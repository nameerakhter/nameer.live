import { cuesFrom } from '../sound/cues'

import { type Drawings, loadDrawings } from './figures'
import { shared } from './ink-material'
import { clamp, smooth } from './math'
import { RUN_FRAMES } from './runner-poses'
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
const RUN = Array.from({ length: RUN_FRAMES }, (_, i) => `run${i}`)
const DRAWINGS_FOR: Record<ShotName, readonly string[]> = {
  cover: ['stand0'],
  taxi: ['stand0', 'ring0', 'ring1'],
  doors: ['stand0'],
  tree: ['stand0', 'tree', 'bird0', 'bird1', 'bird2', 'bird3'],
  giant: ['stand0', 'giant', 'giantHead'],
  river: ['stand0'],
  sundial: ['stand0'],
  rain: ['stand0', 'kneel', 'dogsit0', 'dogcurl', 'cow'],
  mill: ['stand0', ...RUN],
  road: ['stand0', 'dogsit0', ...RUN],
  home: ['stand0', 'give', 'dogsit0'],
}

export class StoryPlayer {
  private readonly stage: Stage
  private readonly loader: ReturnType<typeof loadDrawings>
  private readonly shots = new Map<ShotName, Shot>()
  private readonly abort = new AbortController()
  private readonly resizer: ResizeObserver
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
    this.chapters = this.options.sections.map((element) => ({
      element,
      name: element.dataset.shot as ShotName,
      top: element.getBoundingClientRect().top + window.scrollY,
      height: element.offsetHeight,
      side: Number(element.dataset.side ?? 0),
    }))
    const limit = Math.sqrt(MAX_PIXELS / (this.width * this.height))
    const ratio = Math.min(window.devicePixelRatio, 2, limit) * this.quality
    this.stage.resize(this.width, this.height, Math.max(0.75, ratio))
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
    const held =
      (this.scroll - chapter.top) / Math.max(1, chapter.height - this.height)
    const shown = this.options.still
      ? 1
      : chapter.name === 'home'
        ? smooth(0.4, 0.62, held)
        : smooth(0.12, 0.26, held) * (1 - smooth(0.9, 0.99, held))
    chapter.element.style.setProperty('--shown', shown.toFixed(4))
    if (chapter.name === 'road')
      chapter.element.style.setProperty('--step', String(this.step(chapter)))
    return shown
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
    camera.aspect = moment.aspect
    cuesFrom(this.options.still ? 'nowhere' : chapter.name)
    shot.update({ ...moment, progress: this.progress(chapter) })
    cuesFrom('page')
    const shown = chapter.side ? this.pose(chapter) : 0
    const tall = moment.aspect < 1
    const x = tall ? 0 : chapter.side * shown * this.width * 0.225
    const last = chapter.name === 'home'
    const y =
      tall && chapter.side ? shown * this.height * (last ? 0.16 : 0.29) : 0
    camera.zoom = 1 - shown * (last ? 0.08 : tall ? 0.34 : 0.12)
    camera.setViewOffset(this.width, this.height, x, y, this.width, this.height)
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
