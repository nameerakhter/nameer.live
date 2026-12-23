import { daylight } from './daylight'
import { createDog } from './dog'
import {
  countsFor,
  farewell,
  heroWord,
  layFloor,
  type Floor,
  type Script,
} from './layout'
import { createPeople } from './people'
import { trackPointer } from './pointer'
import { createRenderer, type River } from './renderer'
import { inside, type Formation, type View } from './types'

const PHONE = 821
const MARGIN = 160
const INTRO_SECONDS = 2.9
const HOLD_MS = 650

type CrowdParts = {
  root: HTMLElement
  page: HTMLElement
  canvas: HTMLCanvasElement
  dogLink: HTMLElement
  onLost: () => void
}

export type Crowd = NonNullable<ReturnType<typeof createCrowd>>

export const createCrowd = ({
  root,
  page,
  canvas,
  dogLink,
  onLost,
}: CrowdParts) => {
  const narrow = innerWidth < PHONE
  const counts = countsFor(narrow)
  const height = narrow ? 17.5 : Math.min(36, Math.max(21, innerWidth * 0.0205))
  const renderer = createRenderer(canvas, counts.total)
  if (!renderer) return null

  const listeners = new AbortController()
  const { signal } = listeners
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const people = createPeople(counts.total, counts.wander, height)
  const dog = createDog(height * 1.3)
  const pointer = trackPointer(signal)
  const script: Script = { word: '', sorted: false, question: null }
  const options = { height, narrow, counts, script: () => script }
  let wantSorted = true
  let sortSeen = false
  let cheering = false
  let paused = false
  let floor: Floor
  let width = 0
  let request = 0
  let last = performance.now()
  let time = 0

  const isStill = () => paused || motion.matches
  const list = (): Formation[] => Object.values(floor.formations)

  const measure = () => {
    page.style.transform = ''
    width = root.clientWidth
    floor = layFloor(root, options)
    people.setFormations(list())
    renderer.resize(
      width,
      innerHeight + MARGIN * 2,
      Math.min(devicePixelRatio, 2),
    )
  }

  const viewNow = (): View => ({
    x: 0,
    y: scrollY,
    w: width,
    h: innerHeight,
    pointer: pointer.at && { x: pointer.at.x, y: pointer.at.y + scrollY },
    pressed: pointer.pressed,
  })

  measure()
  const opened = performance.now()
  let intro = isStill() || scrollY > 10 ? 1 : 0
  people.scatter(viewNow())
  dog.place(width / 2 + height * 1.7, scrollY + innerHeight * 0.5)

  const zoomPage = (view: View, dt: number, held: boolean) => {
    if (intro < 1 && !held) intro = Math.min(1, intro + dt / INTRO_SECONDS)
    if (view.y > 4 || isStill()) intro = 1
    const ease = intro < 0.5 ? 4 * intro ** 3 : 1 - (-2 * intro + 2) ** 3 / 2
    const zoom = 1 + (narrow ? 4 : 5) * (1 - ease) ** 2
    page.style.transform = zoom > 1.0005 ? `scale(${zoom})` : ''
    page.style.transformOrigin = `50% ${view.y + view.h / 2}px`
    return zoom
  }

  const direct = (view: View) => {
    const middle = view.y + view.h / 2
    for (const f of list()) {
      const near = Math.max(f.rect.h, view.h) / 2
      f.cheer = cheering && Math.abs(f.rect.y + f.rect.h / 2 - middle) < near
    }
    const { sort } = floor.formations
    if (!sortSeen && (sort.rect.y < view.y + view.h * 0.38 || isStill())) {
      sortSeen = true
      script.sorted = wantSorted
      floor.formations.sort.dirty = true
    }
  }

  const riverIn = (view: View): River | undefined => {
    const [, top, , tall] = floor.river.rect
    const near = top < view.y + view.h + MARGIN && top + tall > view.y - MARGIN
    return near ? floor.river : undefined
  }

  const frame = (now: number) => {
    request = 0
    const still = isStill()
    const dt = Math.min(0.034, (now - last) / 1000)
    last = now
    if (!still) time += dt
    const view = viewNow()
    const held = intro < 1 && now - opened < HOLD_MS
    const zoom = zoomPage(view, dt, held)
    const light = daylight(
      Math.min(1, view.y / Math.max(1, page.offsetHeight - view.h)),
    )
    direct(view)
    if (!held) {
      people.step(dt, time, view, {
        solids: floor.solids,
        sun: light.sun,
        dog: intro < 0.5 ? { x: -1e4, y: 0 } : dog.at,
        still,
      })
    }
    dog.step(held ? 0 : dt, view, floor.yard, floor.solids, still)
    dogLink.style.transform = `translate(${dog.at.x}px, ${dog.at.y}px)`
    dogLink.style.pointerEvents = floor.solids.some((r) =>
      inside(r, dog.at.x, dog.at.y, 24),
    )
      ? 'none'
      : 'auto'
    canvas.style.transform = `translateY(${view.y - MARGIN}px)`
    const count = people.pack({
      x: 0,
      y: view.y - MARGIN,
      w: width,
      h: view.h + MARGIN * 2,
    })
    renderer.draw({
      ...light,
      origin: [0, view.y - MARGIN],
      eye: [width / 2, view.y + view.h / 2],
      zoom,
      time,
      people: people.data,
      count,
      dog: dog.data,
      river: riverIn(view),
    })
    canvas.dataset.ready = ''
    if (!still) schedule()
  }

  const schedule = () => {
    request ||= requestAnimationFrame(frame)
  }

  const remeasure = () => {
    measure()
    schedule()
  }

  let tall = page.offsetHeight
  const watcher = new ResizeObserver(() => {
    if (page.offsetHeight === tall && root.clientWidth === width) return
    tall = page.offsetHeight
    remeasure()
  })
  watcher.observe(page)

  const cheer = (e: Event) => {
    cheering =
      e.target instanceof Element && e.target.closest('[data-cheer]') !== null
    schedule()
  }
  const lose = (e: Event) => {
    e.preventDefault()
    onLost()
  }
  addEventListener('scroll', schedule, { passive: true, signal })
  addEventListener(
    'resize',
    () => {
      if (!narrow) remeasure()
    },
    { signal },
  )
  root.addEventListener('pointerover', cheer, { signal })
  root.addEventListener('focusin', cheer, { signal })
  motion.addEventListener('change', schedule, { signal })
  canvas.addEventListener('webglcontextlost', lose, { signal })
  schedule()

  return {
    narrow,
    setWord: (word: string) => {
      intro = 1
      page.style.transform = ''
      script.word = word
      Object.assign(floor.formations.hero, heroWord(root, options), {
        dirty: true,
      })
      Object.assign(floor.formations.end, farewell(root, options), {
        dirty: true,
      })
      schedule()
    },
    setSorted: (sorted: boolean) => {
      wantSorted = sorted
      sortSeen = true
      script.sorted = sorted
      floor.formations.sort.dirty = true
      schedule()
    },
    ask: (question: number) => {
      script.question = question
      floor.formations.search.dirty = true
      schedule()
    },
    setPaused: (next: boolean) => {
      paused = next
      last = performance.now()
      schedule()
    },
    destroy: () => {
      cancelAnimationFrame(request)
      listeners.abort()
      watcher.disconnect()
      page.style.transform = ''
    },
  }
}

export const isPhone = () => innerWidth < PHONE
