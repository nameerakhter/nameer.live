import * as THREE from 'three'

import { shared } from '../../../../-components/story/ink-material'
import { clamp, smooth } from '../../../../-components/story/math'
import { Stage } from '../../../../-components/story/stage'
import type { Look, Moment, Shot } from '../../../../-components/story/types'
import { type Show, findShow } from '../shows'
import { bioscope } from '../sound/world'

import { Bioscope } from './box'
import { fair } from './fair'
import { Showman } from './figures'
import { Roll, type Slide } from './roll'
import { type Place, aim, insidePlace, restPlace } from './view'

const look: Look = {
  sky: [0xffb52e, 0xffd257, 0xfff0b8],
  horizon: 0.3,
  sunColor: 0xfff8e0,
  sun: [0, 0, 0],
  shade: 0x9080cf,
  ink: 0x231545,
  fogColor: 0xffd98a,
  fog: [30, 300, 0.7],
  light: [-0.42, 0.62, 0.66],
}
const MAX_PIXELS = 3_400_000
const TRAVEL = 1.15
const SLIDE = 0.55
const BLINK = 0.16
const TURN = Math.PI * 2
const STEP = TURN / 12

type PlayerOptions = {
  root: HTMLElement
  canvas: HTMLCanvasElement
  onReady: () => void
  onLost: () => void
}

export class BioscopePlayer {
  private readonly stage: Stage
  private readonly shot: Shot
  private readonly roll = new Roll()
  private readonly box: Bioscope
  private readonly fair: ReturnType<typeof fair>
  private readonly showman: Showman
  private readonly abort = new AbortController()
  private readonly pointer = { x: 0, y: 0 }
  private readonly sway = { x: 0, y: 0 }
  private readonly size = { width: 0, height: 0 }
  private slide?: Slide
  private from?: Slide
  private moved = 1
  private open = 0
  private amount = 0
  private colour = 0
  private angle = 0
  private spin = 0
  private pulled = 0
  private heard = 0
  private hand = 0
  private byHand = -Infinity
  private pane = { width: 0, height: 0 }
  private last = 0
  private twos = -1
  private request = 0
  private painted = ''
  private started = false
  private lastPlace?: Place

  constructor(private readonly options: PlayerOptions) {
    const { canvas, root } = options
    this.stage = new Stage(canvas)
    this.box = new Bioscope(this.roll.texture)
    this.fair = fair()
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(28, 1, 0.08, 900)
    camera.layers.enable(1)
    scene.add(this.box.object, this.fair.object)
    this.shot = {
      scene,
      camera,
      look,
      shadow: { center: new THREE.Vector3(0.4, 2, -0.6), size: 8 },
      update: () => {},
    }
    if (root.dataset.show === 'true') this.amount = this.open = 1
    this.showman = new Showman(() => {
      this.twos = -1
    }, options.onLost)
    scene.add(this.showman.object)
    const { signal } = this.abort
    window.addEventListener(
      'pointermove',
      ({ pointerType, clientX, clientY }) => {
        if (pointerType === 'touch') return
        this.pointer.x = (clientX / window.innerWidth) * 2 - 1
        this.pointer.y = 1 - (clientY / window.innerHeight) * 2
      },
      { signal, passive: true },
    )
    canvas.addEventListener(
      'webglcontextlost',
      (event) => {
        event.preventDefault()
        options.onLost()
      },
      { signal },
    )
    this.request = requestAnimationFrame(this.frame)
  }

  dispose() {
    cancelAnimationFrame(this.request)
    this.abort.abort()
    this.showman.dispose()
    this.stage.dispose()
  }

  private readonly frame = (now: number) => {
    this.request = requestAnimationFrame(this.frame)
    const delta = clamp((now - this.last) / 1000, 0.001, 0.05)
    this.last = now
    const { root, canvas } = this.options
    const bounds = canvas.getBoundingClientRect()
    if (bounds.bottom < 0 || bounds.top > window.innerHeight) return
    const { show, frame, turn } = root.dataset
    const inside = show === 'true'
    const wanted = findShow(root.dataset.reel)
    if (!wanted) return
    const pane = inside ? document.querySelector('[data-pane]') : null
    const rect = pane?.getBoundingClientRect()
    if (this.measure() || (rect && this.stretch(rect))) this.twos = -1
    const slide = { show: wanted, frame: wanted.frames[Number(frame ?? 0)] }
    const loaded =
      this.roll.ready(wanted.print.src) &&
      (!inside || this.roll.ready((slide.frame ?? wanted.frames[0]).src))
    this.pull(Number(turn ?? 0))
    const busy = [
      this.reel(slide, loaded, inside, delta),
      this.travel(inside && Boolean(rect), delta),
      this.wind(delta),
      this.follow(delta),
    ].some(Boolean)
    this.listen(delta)
    const settled = inside && this.amount === 1 && this.colour === 1 && !busy
    this.tell(settled && this.slide?.frame === slide.frame)
    const twos = Math.floor((now / 1000) * 12)
    if (!busy && (twos === this.twos || (settled && root.dataset.live)))
      if (this.twos >= 0) return
    this.twos = twos
    this.draw(now / 1000, delta, rect)
  }

  private measure() {
    const { clientWidth: width, clientHeight: height } = this.options.canvas
    if (width === this.size.width && height === this.size.height) return false
    Object.assign(this.size, { width, height })
    const limit = Math.sqrt(MAX_PIXELS / (width * height))
    const ratio = Math.min(window.devicePixelRatio, 2, limit)
    this.stage.resize(width, height, Math.max(0.75, ratio))
    return true
  }

  private stretch({ width, height }: DOMRect) {
    if (width === this.pane.width && height === this.pane.height) return false
    this.pane = { width, height }
    this.roll.resize(width, height)
    this.box.room.reshape(width / height)
    this.painted = ''
    return true
  }

  private reel(slide: Slide, loaded: boolean, inside: boolean, delta: number) {
    const now = this.slide
    if (now?.show === slide.show && now.frame === slide.frame) {
      const opening = this.open < 1
      this.open = Math.min(1, this.open + delta / BLINK / 1.6)
      if (this.moved < 1) {
        this.moved = Math.min(1, this.moved + delta / SLIDE)
        return true
      }
      return opening
    }
    if (inside && this.amount > 0.5) {
      if (!loaded) return false
      this.change(slide)
      const still = now?.frame.src === slide.frame.src
      this.from = still ? undefined : now
      this.moved = still ? 1 : 0
      if (!still) bioscope.cue('pull')
      return true
    }
    if (now?.show === slide.show) {
      this.slide = slide
      this.painted = ''
      return true
    }
    if (now && this.open === 1 && this.byHand < this.last - 700)
      this.spin = TURN
    if (this.open > 0) {
      this.open = Math.max(0, this.open - delta / BLINK)
      if (this.open === 0) bioscope.cue('shut')
      return true
    }
    if (!loaded) return false
    if (now) bioscope.cue('open')
    this.change(slide)
    return true
  }

  private change(slide: Slide) {
    if (this.slide?.show !== slide.show) this.dress(slide.show)
    this.slide = slide
    this.painted = ''
  }

  private dress(show: Show) {
    this.box.label(show)
    this.box.room.tint(show.paper)
  }

  private travel(inside: boolean, delta: number) {
    const before = this.amount
    const way = inside ? 1 : -1.5
    if (inside && before === 0) bioscope.cue('lens')
    if (!inside && before === 1) bioscope.cue('lens', { rate: 1.3 })
    this.amount = clamp(before + (way * delta) / TRAVEL)
    this.colour = clamp(
      this.colour + (inside ? this.develop(delta) : -delta * 3),
    )
    return this.amount !== before || (this.colour > 0 && this.colour < 1)
  }

  private develop(delta: number) {
    return this.amount > 0.55 ? delta * 2.4 : 0
  }

  private pull(turned: number) {
    if (turned === this.pulled) return
    this.angle += turned - this.pulled
    this.pulled = turned
    this.byHand = this.last
    this.twos = -1
  }

  private wind(delta: number) {
    if (this.spin <= 0) return false
    const step = Math.min(this.spin, delta * TURN * 1.35)
    this.spin -= step
    this.angle -= step
    return true
  }

  private listen(delta: number) {
    const turned = Math.abs(this.angle - this.heard)
    if (Math.round(this.angle / STEP) !== Math.round(this.heard / STEP))
      bioscope.cue('tooth', { level: 1 - clamp(this.hand / 12) * 0.5 })
    this.heard = this.angle
    const ease = 1 - Math.exp(-delta * 14)
    this.hand += (turned / delta - this.hand) * ease
    if (this.hand > 0.15)
      bioscope.run(
        'crank',
        clamp(this.hand / 7) ** 0.7,
        0.8 + clamp(this.hand / 14) * 0.4,
      )
    const rolling = this.moved < 1 ? 1 : clamp(this.hand / 9) * 0.6
    if (rolling > 0.02) bioscope.run('reel', rolling, 0.85 + rolling * 0.35)
    bioscope.blend({ fair: 1 - this.amount, box: this.amount })
  }

  private follow(delta: number) {
    const ease = 1 - Math.exp(-delta * 4)
    const dx = this.pointer.x * 0.55 - this.sway.x
    const dy = this.pointer.y * 0.22 - this.sway.y
    this.sway.x += dx * ease
    this.sway.y += dy * ease
    return this.amount < 1 && Math.hypot(dx, dy) > 0.012
  }

  private tell(arrived: boolean) {
    const { root } = this.options
    if (arrived === (root.dataset.arrived === 'true')) return
    if (arrived) root.dataset.arrived = 'true'
    else delete root.dataset.arrived
  }

  private paint() {
    if (!this.slide) return
    const moved = smooth(0, 1, Math.floor(this.moved * 9) / 9)
    const colour = Math.floor(this.colour * 9) / 9
    const key = [moved, colour].join()
    if (key === this.painted) return
    this.painted = key
    this.roll.draw(this.slide, colour, this.from, moved)
  }

  private draw(time: number, delta: number, rect: DOMRect | undefined) {
    const anchor = this.options.root.querySelector('[data-anchor]')
    if (!anchor) return
    this.paint()
    shared.uTime.value = time
    shared.uBoil.value = Math.floor(time * 6) % 5
    const angle = Math.round(this.angle / STEP) * STEP
    this.box.turn(angle)
    this.box.blink(smooth(0, 1, this.open))
    this.box.room.wind(angle + this.moved * 3)
    this.fair.update(time)
    const moment: Moment = {
      progress: 0,
      time,
      twos: this.twos,
      delta,
      speed: 0,
      pointer: { x: 0, y: 0, active: false },
      aspect: this.size.width / this.size.height,
    }
    this.showman.update(angle, moment)
    const place = rect && insidePlace(rect)
    if (place) this.lastPlace = place
    aim(
      this.shot.camera,
      this.size,
      restPlace(anchor),
      this.lastPlace,
      smooth(0, 1, this.amount),
      this.sway,
    )
    this.stage.draw(this.shot)
    if (this.started || !this.slide) return
    this.started = true
    this.options.onReady()
  }
}
