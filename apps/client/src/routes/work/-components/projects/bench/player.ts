import * as THREE from 'three'

import { loadDrawings } from '../../../../-components/story/figures'
import { shared } from '../../../../-components/story/ink-material'
import { clamp, smooth } from '../../../../-components/story/math'
import { Stage } from '../../../../-components/story/stage'
import type { Moment } from '../../../../-components/story/types'
import type { Product } from '../product-data'
import { bench } from '../sound/world'

import { FLOORS } from './floors'
import { type Frame, type Machine, buildMachine } from './machine'
import { type Page, type Rect, measurePages, placeNotes } from './pages'
import { type Shelf, buildShelf } from './shelf'
import {
  LIFTED,
  SETTLED,
  layerAt,
  progressOfLayer,
  travelled,
} from './timeline'

type PlayerOptions = {
  root: HTMLElement
  canvas: HTMLCanvasElement
  products: readonly Product[]
  paper: string
  onReady: () => void
  onLost: () => void
  onOpen: (id: string) => void
}

const MAX_PIXELS = 3_200_000
const FRAMES_PER_CHECK = 45
const LOOSE = 0.06
const TILT = [-1.61, -1.53]
const DRAWN: Record<string, readonly string[]> = {
  'chat-forge': ['tree', 'birdsit'],
  'ai-assistant': ['giant', 'giantHead'],
  'stray-reporter': ['dogcurl'],
}

export class BenchPlayer {
  private readonly stage: Stage
  private readonly loader: ReturnType<typeof loadDrawings>
  private readonly machines = new Map<string, Machine>()
  private readonly abort = new AbortController()
  private readonly resizer: ResizeObserver
  private readonly watcher: IntersectionObserver
  private readonly pointer = { x: 0, y: 0, active: false }
  private readonly aim = { x: 0, y: 0 }
  private readonly ray = new THREE.Raycaster()
  private shelf?: Shelf
  private pages: Page[] = []
  private rows: HTMLElement[] = []
  private width = 1
  private height = 1
  private start = 0
  private scroll = 0
  private last = 0
  private quality = 1
  private slow = 0
  private counted = 0
  private ready = false
  private seen = true
  private held = false
  private drag?: { id: number; x: number; moved: number }
  private turn = 0
  private index = 0
  private lifted = 0

  constructor(private readonly options: PlayerOptions) {
    const { canvas, root } = options
    this.stage = new Stage(canvas)
    this.loader = loadDrawings((name) => this.arrived(name))
    this.loader.ready.catch(options.onLost)
    const { signal } = this.abort
    window.addEventListener('pointermove', this.point, {
      signal,
      passive: true,
    })
    canvas.addEventListener('pointerdown', this.grab, { signal })
    canvas.addEventListener('mousedown', (event) => event.preventDefault(), {
      signal,
    })
    canvas.addEventListener('pointermove', this.pull, { signal })
    canvas.addEventListener('pointerup', this.release, { signal })
    canvas.addEventListener('pointercancel', () => (this.drag = undefined), {
      signal,
    })
    canvas.addEventListener(
      'webglcontextlost',
      (event) => {
        event.preventDefault()
        options.onLost()
      },
      { signal },
    )
    for (const type of ['pointerover', 'focusin'])
      root.addEventListener(type, (event) => this.light(event.target), {
        signal,
      })
    root.addEventListener('pointerleave', () => this.light(null), { signal })
    this.resizer = new ResizeObserver(this.measure)
    this.resizer.observe(root)
    this.watcher = new IntersectionObserver(([entry]) => {
      this.seen = entry.isIntersecting
      this.run()
    })
    this.watcher.observe(root)
    window.addEventListener('resize', this.measure, { signal })
    this.measure()
    this.scroll = window.scrollY
    this.run()
  }

  pause(held: boolean) {
    this.held = held
    this.run()
  }

  goTo(id: string, layer: number) {
    const page = this.pages.find(({ product }) => product?.id === id)
    if (!page?.product) return
    window.scrollTo({
      top:
        this.start +
        page.top +
        page.travel * progressOfLayer(page.product, layer),
      behavior: 'smooth',
    })
  }

  dispose() {
    this.abort.abort()
    this.resizer.disconnect()
    this.watcher.disconnect()
    this.loader.stop()
    this.stage.renderer.setAnimationLoop(null)
    this.stage.dispose()
  }

  private run() {
    this.stage.renderer.setAnimationLoop(
      this.seen && !this.held ? this.frame : null,
    )
  }

  private arrived(name: string) {
    for (const [id, names] of Object.entries(DRAWN))
      if (names.includes(name)) this.machines.delete(id)
  }

  private readonly measure = () => {
    const { canvas, root } = this.options
    this.width = canvas.clientWidth
    this.height = canvas.clientHeight
    this.start = root.getBoundingClientRect().top + window.scrollY
    this.rows = [...root.querySelectorAll<HTMLElement>('[data-row]')]
    this.pages = measurePages(root, this.options.products, this.start)
    const limit = Math.sqrt(MAX_PIXELS / (this.width * this.height))
    const ratio = Math.min(window.devicePixelRatio, 2, limit) * this.quality
    this.stage.resize(this.width, this.height, Math.max(0.75, ratio))
  }

  private readonly point = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return
    this.pointer.x = (event.clientX / this.width) * 2 - 1
    this.pointer.y = 1 - (event.clientY / this.height) * 2
  }

  private readonly grab = (event: PointerEvent) => {
    this.drag = { id: event.pointerId, x: event.clientX, moved: 0 }
    this.options.canvas.setPointerCapture(event.pointerId)
  }

  private readonly pull = (event: PointerEvent) => {
    if (!this.drag) {
      this.hover(event)
      return
    }
    const dx = event.clientX - this.drag.x
    this.drag.x = event.clientX
    this.drag.moved += Math.abs(dx)
    this.turn = clamp(this.turn - (dx / this.width) * 3.2, -1.1, 0.75)
  }

  private readonly release = (event: PointerEvent) => {
    const moved = this.drag?.moved ?? 0
    this.drag = undefined
    if (moved > 6) return
    const page = this.pages[this.index]
    const hit = this.hit(event)
    if (hit < 0) return
    if (!page.product) {
      this.rows[hit]?.click()
      return
    }
    const machine = this.machines.get(page.product.id)
    if (machine && (machine.frame.open < 0.4 || hit === 0))
      this.options.onOpen(page.product.id)
    else this.goTo(page.product.id, hit)
  }

  private hit(event: PointerEvent) {
    const page = this.pages[this.index]
    const shot = page.product ? this.machines.get(page.product.id) : this.shelf
    if (!shot) return -1
    const box = this.options.canvas.getBoundingClientRect()
    this.ray.layers.enableAll()
    this.ray.setFromCamera(
      new THREE.Vector2(
        ((event.clientX - box.left) / this.width) * 2 - 1,
        1 - ((event.clientY - box.top) / this.height) * 2,
      ),
      shot.camera,
    )
    const targets = 'boards' in shot ? shot.boards : shot.lids
    const [first] = this.ray.intersectObjects(targets, false)
    return first ? targets.indexOf(first.object as THREE.Mesh) : -1
  }

  private hover(event: PointerEvent) {
    if (event.pointerType === 'touch') return
    const hit = this.hit(event)
    this.options.canvas.style.cursor = hit < 0 ? 'grab' : 'pointer'
    if (!this.pages[this.index].product) this.lightRow(hit)
  }

  private light(target: EventTarget | null) {
    const row =
      target instanceof Element
        ? target.closest<HTMLElement>('[data-row]')
        : null
    if (target !== this.options.canvas)
      this.lightRow(row ? this.rows.indexOf(row) : -1)
  }

  private lightRow(index: number) {
    if (this.shelf) this.shelf.lit = index
    this.rows.forEach((row, i) => row.toggleAttribute('data-on', i === index))
  }

  private readonly frame = (now: number) => {
    const delta = clamp((now - this.last) / 1000, 0.001, 0.1)
    this.last = now
    const raw = window.scrollY
    const jump = Math.abs(raw - this.scroll) > this.height * 2.5
    this.scroll = jump
      ? raw
      : this.scroll + (raw - this.scroll) * (1 - Math.exp(-delta * 9))
    const ease = 1 - Math.exp(-delta * 4)
    this.aim.x += (this.pointer.x - this.aim.x) * ease
    this.aim.y += (this.pointer.y - this.aim.y) * ease
    const time = now / 1000
    shared.uTime.value = time
    shared.uBoil.value = Math.floor(time * 6) % 5
    const moment: Moment = {
      progress: 0,
      time,
      twos: Math.floor(time * 12),
      delta,
      speed: 0,
      pointer: { ...this.aim, active: true },
      aspect: this.width / this.height,
    }
    const at = raw - this.start
    const next = this.pages.findIndex((page) => page.top - this.height > at)
    const upcoming = next < 0 ? this.pages.length - 1 : next - 1
    const entering = this.pages[upcoming]
    const amount = clamp((at - (entering.top - this.height)) / this.height)
    const index = Math.max(
      0,
      amount >= 1 || !upcoming ? upcoming : upcoming - 1,
    )
    if (index !== this.index) {
      this.index = index
      this.turn = 0
      this.lifted = 0
    }
    const shot = this.prepare(index, moment)
    if (index !== upcoming && amount > 0.001) {
      this.stage.draw(shot, {
        shot: this.prepare(upcoming, moment),
        amount,
        angle: TILT[upcoming % 2],
      })
    } else this.stage.draw(shot)
    if (!this.ready) {
      this.ready = true
      this.options.onReady()
    }
    this.balance(delta)
  }

  private prepare(index: number, moment: Moment) {
    const page = this.pages[index]
    const { product, stage } = page
    if (!product) {
      const shelf = this.bench()
      this.aimAt(shelf.frame, {
        ...stage,
        y: stage.y - (window.scrollY - this.start - page.top),
      })
      shelf.camera.aspect = moment.aspect
      shelf.camera.updateProjectionMatrix()
      shelf.update(moment)
      return shelf
    }
    const machine = this.machine(product)
    const { frame, camera } = machine
    const progress = clamp((this.scroll - this.start - page.top) / page.travel)
    frame.open =
      smooth(0.06, LIFTED, progress) * (1 - smooth(SETTLED, 0.96, progress))
    frame.step = travelled(product, progress)
    const loose = 1 - frame.open
    const covered = Math.max(0, stage.y + stage.height - page.summaryTop)
    this.aimAt(frame, {
      ...stage,
      height: stage.height - covered * loose,
      width:
        stage.width + Math.max(0, page.right - stage.x - stage.width) * loose,
    })
    frame.follow = moment.aspect < 1 || this.height < 541
    camera.aspect = moment.aspect
    camera.updateProjectionMatrix()
    machine.update(moment)
    this.write(page, product, machine, index)
    return machine
  }

  private aimAt(frame: Frame, area: Rect) {
    frame.area = area
    frame.screen = { width: this.width, height: this.height }
    frame.turn += (this.turn - frame.turn) * 0.16
  }

  private write(page: Page, product: Product, machine: Machine, index: number) {
    const { frame } = machine
    const { element } = page
    const open = frame.open > 0.45
    element.toggleAttribute('data-open', open)
    if (index === this.index) this.listen(frame.open)
    element.style.setProperty('--open', frame.open.toFixed(3))
    placeNotes(page, layerAt(product, frame.step), machine, {
      width: this.width,
      height: this.height,
    })
  }

  private listen(open: number) {
    const before = this.lifted
    this.lifted = open
    if (before < LOOSE && open >= LOOSE) bench.cue('latch')
    if (before < 0.4 && open >= 0.4) bench.cue('lift')
    if (before >= LOOSE && open < LOOSE) bench.cue('close')
  }

  private bench() {
    this.shelf ??= buildShelf(
      this.options.paper,
      this.options.products.map(({ id }) => `/taken-apart/${id}-small.webp`),
      this.loader.drawings,
    )
    return this.shelf
  }

  private machine(product: Product) {
    const known = this.machines.get(product.id)
    if (known) return known
    const { drawings } = this.loader
    const machine = buildMachine({
      paper: product.paper,
      screen: `/taken-apart/${product.id}.webp`,
      layers: product.layers.map(({ share, aside }) => ({
        pencil: share === 'other',
        aside: aside === true,
      })),
      floors: FLOORS[product.id](drawings),
      reply: product.reply !== undefined,
      drawings,
    })
    this.machines.set(product.id, machine)
    return machine
  }

  private balance(delta: number) {
    this.counted++
    if (delta > 0.021) this.slow++
    if (this.counted < FRAMES_PER_CHECK) return
    if (this.slow > FRAMES_PER_CHECK * 0.6 && this.quality > 0.55) {
      this.quality *= 0.86
      this.measure()
    }
    this.counted = 0
    this.slow = 0
  }
}
