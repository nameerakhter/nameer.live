import { cuesFrom } from '../sound/cues'

import { type Drawings, loadDrawings } from './figures'
import { type Room, fit, freeAt, roomIn } from './framing'
import { shared } from './ink-material'
import { clamp, lerp, smooth } from './math'
import { coverShot } from './scenes/cover'
import { doorsShot } from './scenes/doors'
import { giantShot } from './scenes/giant'
import { homeShot } from './scenes/home'
import { millShot } from './scenes/mill'
import { rainShot } from './scenes/rain'
import { riverShot } from './scenes/river'
import { roadShot } from './scenes/road'
import { sundialShot } from './scenes/sundial'
import { taxiShot } from './scenes/taxi'
import { treeShot } from './scenes/tree'
import { Stage } from './stage'
import type { Moment, Shot } from './types'

export type ShotName =
  | 'cover'
  | 'taxi'
  | 'doors'
  | 'tree'
  | 'giant'
  | 'river'
  | 'sundial'
  | 'rain'
  | 'mill'
  | 'road'
  | 'home'

type StoryOptions = {
  canvas: HTMLCanvasElement
  sections: readonly HTMLElement[]
  years: readonly string[]
  still: boolean
  onDrawn: (name: ShotName) => void
  onLost: () => void
}

type Chapter = {
  element: HTMLElement
  name: ShotName
  top: number
  height: number
  side: number
  room: Room
}

const WIPES = [
  -1.05, -1.7, -2.1, -1.35, -0.62, -1.8, -1.2, -2.35, -1.05, -1.75, -1.4,
]
const MAX_PIXELS = 3_400_000
const STILL_PROGRESS: Partial<Record<ShotName, number>> = {
  cover: 0,
  home: 0.86,
  mill: 0.55,
  rain: 0.55,
}
const FRAMES_PER_CHECK = 45
/** When the caption of a section leaves, as a share of its scroll. */
const CAPTION_LEAVES: Partial<Record<ShotName, readonly [number, number]>> = {
  cover: [0.8, 0.97],
  road: [0.93, 0.99],
}
const frames = (name: string, count: number) =>
  Array.from({ length: count }, (_, i) => `${name}${i}`)
const DRAWINGS_FOR: Record<ShotName, readonly string[]> = {
  cover: ['stand0'],
  taxi: ['stand0', 'ring0', 'ring1'],
  doors: ['stand0'],
  tree: ['stand0', 'tree', 'bird0', 'bird1', 'bird2', 'bird3'],
  giant: ['stand0', 'giant', 'giantHead'],
  river: ['stand0'],
  sundial: ['stand0'],
  rain: ['stand0', 'kneel', 'dogsit0', 'dogcurl', 'cow'],
  mill: ['stand0', ...frames('run', 12)],
  road: ['stand0', 'dogsit0', ...frames('run', 12), ...frames('dogrun', 8)],
  home: ['stand0', 'give', 'dogsit0'],
}

export class StoryPlayer {
  private readonly stage: Stage
  private readonly loader: ReturnType<typeof loadDrawings>
  private readonly shots = new Map<ShotName, Shot>()
  private readonly abort = new AbortController()
  private readonly resizer: ResizeObserver
  private readonly papers: ResizeObserver
  private readonly pointer = { x: 0, y: 0, active: false }
  private readonly aim = { x: 0, y: 0 }
  private chapters: Chapter[] = []
  private width = 1
  private height = 1
  private quality = 1
  private scroll = window.scrollY
  private last = 0
  private slow = 0
  private counted = 0
  private readonly reported = new Set<ShotName>()
  private wanted: ShotName | undefined
  private warmAt = 0

  constructor(private readonly options: StoryOptions) {
    this.stage = new Stage(options.canvas)
    this.loader = loadDrawings(() => this.refresh())
    this.loader.ready.then(() => this.refresh(), options.onLost)
    const { signal } = this.abort
    window.addEventListener('pointermove', this.point, {
      signal,
      passive: true,
    })
    document.addEventListener(
      'pointerleave',
      () => (this.pointer.active = false),
      { signal },
    )
    options.canvas.addEventListener(
      'webglcontextlost',
      (event) => {
        event.preventDefault()
        options.onLost()
      },
      { signal },
    )
    this.resizer = new ResizeObserver(this.measure)
    this.resizer.observe(document.body)
    this.papers = new ResizeObserver(this.place)
    options.sections.forEach((section) =>
      section
        .querySelectorAll('[data-caption], [data-panel]')
        .forEach((paper) => this.papers.observe(paper)),
    )
    window.addEventListener('resize', this.measure, { signal })
    this.measure()
    if (options.still)
      window.addEventListener('scroll', () => this.refresh(), {
        signal,
        passive: true,
      })
    else this.stage.renderer.setAnimationLoop(this.frame)
  }

  dispose() {
    this.abort.abort()
    this.resizer.disconnect()
    this.papers.disconnect()
    this.loader.stop()
    this.stage.renderer.setAnimationLoop(null)
    this.stage.dispose()
  }

  private readonly point = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return
    this.pointer.x = (event.clientX / this.width) * 2 - 1
    this.pointer.y = 1 - (event.clientY / this.height) * 2
    this.pointer.active = true
  }

  private readonly measure = () => {
    const { canvas } = this.options
    this.width = canvas.clientWidth
    this.height = canvas.clientHeight
    const limit = Math.sqrt(MAX_PIXELS / (this.width * this.height))
    const ratio = Math.min(window.devicePixelRatio, 2, limit) * this.quality
    this.stage.resize(this.width, this.height, Math.max(0.75, ratio))
    this.place()
  }

  private readonly place = () => {
    this.chapters = this.options.sections.map((element) => ({
      element,
      name: element.dataset.shot as ShotName,
      top: element.getBoundingClientRect().top + window.scrollY,
      height: element.offsetHeight,
      side: Number(element.dataset.side ?? 0),
      room: roomIn(element),
    }))
    this.refresh()
  }

  private refresh() {
    if (this.options.still) requestAnimationFrame(this.frame)
  }

  private readonly frame = (now: number) => {
    const delta = clamp((now - this.last) / 1000, 0.001, 0.1)
    this.last = now
    const { still } = this.options
    const previous = this.scroll
    const jump = Math.abs(window.scrollY - this.scroll) > this.height * 3
    this.scroll =
      still || jump
        ? window.scrollY
        : this.scroll +
          (window.scrollY - this.scroll) * (1 - Math.exp(-delta * 8))
    this.aim.x += (this.pointer.x - this.aim.x) * (1 - Math.exp(-delta * 4))
    this.aim.y += (this.pointer.y - this.aim.y) * (1 - Math.exp(-delta * 4))
    const time = still ? 4 : now / 1000
    shared.uTime.value = time
    shared.uBoil.value = Math.floor(time * 6) % 5
    this.chapters.forEach((chapter) => this.pose(chapter))

    const index = Math.max(
      0,
      this.chapters.filter(
        (c) => this.scroll >= c.top - (still ? this.height / 2 : 0),
      ).length - 1,
    )
    const current = this.chapters[index]
    const next = this.chapters[index + 1]
    if (!current) return
    this.want(current.name, next?.name)
    if (!this.drawn(current.name)) return
    const speed = jump ? 0 : (this.scroll - previous) / this.height / delta / 9
    const moment: Moment = {
      progress: 0,
      time,
      twos: Math.floor(time * 12),
      delta,
      speed,
      pointer: { ...this.aim, active: this.pointer.active && !still },
      aspect: this.width / this.height,
    }
    const shot = this.prepare(current, moment)
    const amount =
      next && !still
        ? (this.scroll - (next.top - this.height)) / this.height
        : 0
    if (next && amount > 0.001 && this.drawn(next.name)) {
      this.stage.draw(shot, {
        shot: this.prepare(next, moment),
        amount: smooth(0, 1, amount),
        angle: WIPES[index],
      })
    } else this.stage.draw(shot)
    if (!this.reported.size) this.warmAt = now + 500
    this.report()
    if (still) return
    if (now > this.warmAt && Math.abs(speed) < 0.005) this.warm(now, index)
    this.balance(delta)
  }

  private want(name: ShotName, next?: ShotName) {
    if (this.wanted === name) return
    this.wanted = name
    this.loader.want([
      ...DRAWINGS_FOR[name],
      ...(next ? DRAWINGS_FOR[next] : []),
    ])
  }

  /** The page keeps the still of a scene until the scene is built. */
  private report() {
    this.shots.forEach((_, name) => {
      if (this.reported.has(name)) return
      this.reported.add(name)
      this.options.onDrawn(name)
    })
  }

  private drawn(name: ShotName) {
    return DRAWINGS_FOR[name].every((drawing) =>
      this.loader.drawings.has(drawing),
    )
  }

  private pose(chapter: Chapter) {
    const { element, name } = chapter
    const held =
      (this.scroll - chapter.top) / Math.max(1, chapter.height - this.height)
    const { still } = this.options
    const shown = still
      ? 1
      : name === 'home'
        ? smooth(0.4, 0.62, held)
        : smooth(0.12, 0.26, held) * (1 - smooth(0.9, 0.99, held))
    const [leaves, left] = CAPTION_LEAVES[name] ?? [0.09, 0.19]
    const gone = still || name === 'home' ? 0 : smooth(leaves, left, held)
    element.style.setProperty('--shown', shown.toFixed(4))
    element.style.setProperty('--gone', gone.toFixed(4))
    element.toggleAttribute('data-caption-gone', gone === 1)
    if (name === 'road')
      element.style.setProperty('--step', String(this.step(chapter)))
    return { shown: chapter.side ? shown : 0, gone }
  }

  private step(chapter: Chapter) {
    const passed = this.progress(chapter) * this.options.years.length
    return Math.max(0, Math.round(passed - 0.55))
  }

  private progress(chapter: Chapter) {
    if (this.options.still) return STILL_PROGRESS[chapter.name] ?? 0.46
    const lead = chapter.top > 0 ? this.height * 0.5 : 0
    return clamp((this.scroll - chapter.top + lead) / chapter.height)
  }

  private prepare(chapter: Chapter, moment: Moment) {
    const shot = this.shot(chapter.name)
    const { camera } = shot
    const { width, height } = this
    const { shown, gone } = this.pose(chapter)
    const free = freeAt(chapter.room, shown, gone)
    camera.aspect = moment.aspect
    cuesFrom(this.options.still ? 'nowhere' : chapter.name)
    shot.update({
      ...moment,
      progress: this.progress(chapter),
      view: { height, free },
    })
    cuesFrom('page')
    if (moment.aspect >= 1) {
      const x = chapter.side * shown * width * 0.225
      camera.zoom = 1 - shown * (chapter.name === 'home' ? 0.08 : 0.12)
      camera.setViewOffset(width, height, x, 0, width, height)
      return shot
    }
    const band = (chapter.room.top + chapter.room.raised) / 2
    const open = (chapter.room.raised - chapter.room.top) / height
    const [zoom, centre] =
      chapter.name === 'home'
        ? [0.92, height * 0.34]
        : [clamp(open * 2.4, 0.3, 0.9), band]
    fit(camera, shot.subject, {
      width,
      height,
      free,
      zoom: lerp(1, zoom, shown),
      centre: lerp(height / 2, centre, shown),
    })
    return shot
  }

  private shot(name: ShotName) {
    const existing = this.shots.get(name)
    if (existing) return existing
    const shot = this.build(name, this.loader.drawings)
    this.shots.set(name, shot)
    return shot
  }

  private build(name: ShotName, drawings: Drawings): Shot {
    switch (name) {
      case 'cover':
        return coverShot(drawings)
      case 'taxi':
        return taxiShot(drawings)
      case 'doors':
        return doorsShot(drawings)
      case 'tree':
        return treeShot(drawings)
      case 'giant':
        return giantShot(drawings)
      case 'river':
        return riverShot(drawings)
      case 'sundial':
        return sundialShot(drawings)
      case 'rain':
        return rainShot(drawings)
      case 'mill':
        return millShot(drawings)
      case 'road':
        return roadShot(drawings, this.options.years)
      case 'home':
        return homeShot(drawings)
    }
  }

  private warm(now: number, index: number) {
    const order = [
      ...this.chapters.slice(index + 1),
      ...this.chapters.slice(0, index),
    ]
    const waiting = order.filter((c) => !this.shots.has(c.name))
    if (!waiting.length) {
      this.warmAt = Infinity
      return
    }
    const chapter = waiting.find((c) => this.drawn(c.name))
    if (chapter) this.stage.warm(this.shot(chapter.name))
    this.warmAt = now + 350
  }

  private balance(delta: number) {
    if (this.warmAt !== Infinity) return
    this.counted++
    if (delta > 0.021) this.slow++
    if (this.counted < FRAMES_PER_CHECK) return
    if (this.slow > FRAMES_PER_CHECK * 0.5 && this.quality > 0.55) {
      this.quality *= 0.84
      this.measure()
    }
    this.counted = 0
    this.slow = 0
  }
}
