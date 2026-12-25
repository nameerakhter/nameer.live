import * as THREE from 'three'

import { cue } from '../../../../-components/sound/cues'
import {
  Dog,
  Runner,
  loadDrawings,
} from '../../../../-components/story/figures'
import { shared } from '../../../../-components/story/ink-material'
import { clamp, lerp } from '../../../../-components/story/math'
import { Stage } from '../../../../-components/story/stage'
import type { Moment, Shot } from '../../../../-components/story/types'
import { LEGS, SCREENS, legAt, monthAt } from '../journey'
import { OPEN_TRACK, SECTIONS, yearAndMonth } from '../timeline'

import { film } from './camera'
import { fields, mountains, plants, skyClouds, stream } from './land'
import { MONTH, spotAt } from './line'
import { lookAt } from './seasons'
import { CARS, LINE_END, frontOf } from './sidings'
import { monthPosts, pegs, station, yearSign } from './stations'
import { buffer, tracks, viaduct } from './track'
import { Train } from './train'

export type RidePlace = { month: number; leg: number }

type RideOptions = {
  canvas: HTMLCanvasElement
  section: HTMLElement
  still: boolean
  onReady: () => void
  onLost: () => void
  onMove: (place: RidePlace) => void
}

type Chunk = { group: THREE.Group; from: number; to: number }

const MAX_PIXELS = 3_000_000
const CHUNK = 6
const FIRST_MONTH = -6
const SIGHT = 21
const NEEDED = ['stand0', 'dogsit0', 'giantHead', 'birdsit']

export class RidePlayer {
  private readonly stage: Stage
  private readonly loader = loadDrawings(() => this.arrive())
  private readonly scene = new THREE.Scene()
  private readonly camera = new THREE.PerspectiveCamera(30, 1, 0.5, 1600)
  private readonly chunks: Chunk[] = []
  private readonly abort = new AbortController()
  private readonly resizer = new ResizeObserver(() => this.measure())
  private readonly watcher: IntersectionObserver
  private readonly pointer = { x: 0, y: 0 }
  private readonly aim = { x: 0, y: 0 }
  private readonly shot: Shot
  private train?: Train
  private runner?: Runner
  private dog?: Dog
  private top = 0
  private width = 1
  private height = 1
  private screenHeight = 1
  private quality = 1
  private scroll = window.scrollY
  private last = 0
  private slow = 0
  private counted = 0
  private ready = false
  private passed = -1
  private rung = -1
  private before = 0
  private pace = 0

  constructor(private readonly options: RideOptions) {
    this.stage = new Stage(options.canvas)
    this.camera.layers.enable(1)
    this.shot = {
      scene: this.scene,
      camera: this.camera,
      look: lookAt(0),
      shadow: { center: new THREE.Vector3(), size: 30 },
      update: () => {},
    }
    this.loader.ready.catch(options.onLost)
    const { signal } = this.abort
    window.addEventListener('pointermove', this.point, {
      signal,
      passive: true,
    })
    window.addEventListener('resize', () => this.measure(), { signal })
    options.canvas.addEventListener(
      'webglcontextlost',
      (event) => {
        event.preventDefault()
        options.onLost()
      },
      { signal },
    )
    this.resizer.observe(document.body)
    this.watcher = new IntersectionObserver(([entry]) =>
      this.run(entry.isIntersecting),
    )
    this.watcher.observe(options.section)
    if (options.still)
      window.addEventListener('scroll', () => this.refresh(), {
        signal,
        passive: true,
      })
    this.measure()
  }

  dispose() {
    this.abort.abort()
    this.resizer.disconnect()
    this.watcher.disconnect()
    this.loader.stop()
    this.stage.renderer.setAnimationLoop(null)
    this.stage.dispose()
  }

  private run(visible: boolean) {
    if (this.options.still) this.refresh()
    else this.stage.renderer.setAnimationLoop(visible ? this.frame : null)
  }

  private refresh() {
    if (this.options.still) requestAnimationFrame(this.frame)
  }

  private arrive() {
    if (this.train || !NEEDED.every((n) => this.loader.drawings.has(n))) return
    this.build()
    this.refresh()
  }

  private build() {
    const { scene } = this
    const { drawings } = this.loader
    const lastMonth = Math.ceil(LINE_END / MONTH) + 22
    for (let from = FIRST_MONTH; from < lastMonth; from += CHUNK) {
      const group = new THREE.Group()
      const months = Array.from({ length: CHUNK }, (_, i) => from + i)
      group.add(...months.map(fields), plants(months))
      group.add(
        monthPosts(months.filter((m) => m >= 0 && m * MONTH < LINE_END)),
      )
      const start = Math.max(from * MONTH, -26)
      const end = Math.min((from + CHUNK) * MONTH, LINE_END + 16)
      if (end > start) group.add(tracks(start, end))
      for (const month of months)
        if (
          month > 0 &&
          month < LINE_END / MONTH &&
          yearAndMonth(month).month === 0
        )
          group.add(yearSign(month))
      for (const section of SECTIONS)
        if (section.from >= from && section.from < from + CHUNK)
          group.add(station(section))
      this.chunks.push({ group, from, to: from + CHUNK })
      scene.add(group)
    }
    for (const gap of OPEN_TRACK)
      scene.add(viaduct(gap), stream(gap.from, gap.to))
    scene.add(
      buffer(-25),
      pegs(),
      mountains(-60, LINE_END),
      skyClouds(-60, LINE_END),
    )
    this.train = new Train(drawings)
    scene.add(this.train.object)
    this.runner = new Runner(drawings)
    this.runner.object.scale.setScalar(1.42)
    this.runner.attach(scene)
    this.dog = new Dog(drawings)
    this.dog.pose = 'sit'
    scene.add(this.dog.mesh)
  }

  private readonly point = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return
    this.pointer.x = (event.clientX / this.width) * 2 - 1
    this.pointer.y = 1 - (event.clientY / this.height) * 2
  }

  private measure() {
    const { canvas, section } = this.options
    this.width = canvas.clientWidth
    this.height = canvas.clientHeight
    this.top = section.getBoundingClientRect().top + window.scrollY
    this.screenHeight = section.offsetHeight / (SCREENS + 1)
    const limit = Math.sqrt(MAX_PIXELS / (this.width * this.height))
    const ratio = Math.min(window.devicePixelRatio, 2, limit) * this.quality
    this.stage.resize(this.width, this.height, Math.max(0.75, ratio))
    this.refresh()
  }

  private readonly frame = (now: number) => {
    const { still } = this.options
    const delta = clamp((now - this.last) / 1000, 0.001, 0.1)
    this.last = now
    const jump = Math.abs(window.scrollY - this.scroll) > this.height * 2.5
    this.scroll =
      still || jump
        ? window.scrollY
        : lerp(this.scroll, window.scrollY, 1 - Math.exp(-delta * 9))
    const raw = clamp((this.scroll - this.top) / this.screenHeight, 0, SCREENS)
    const index = legAt(raw)
    const leg = LEGS[index]
    const screen = still ? lerp(leg.start, leg.end, 0.55) : raw
    const month = monthAt(screen)
    this.options.onMove({ month, leg: index })
    if (!this.train || !this.runner || !this.dog) return
    const ease = 1 - Math.exp(-delta * 4)
    this.aim.x = lerp(this.aim.x, still ? 0 : this.pointer.x, ease)
    this.aim.y = lerp(this.aim.y, still ? 0 : this.pointer.y, ease)
    const time = still ? 4 : now / 1000
    const moment: Moment = {
      progress: 0,
      time,
      twos: Math.floor(time * 12),
      delta,
      speed: 0,
      pointer: { ...this.aim, active: false },
      aspect: this.width / this.height,
    }
    shared.uTime.value = time
    shared.uBoil.value = Math.floor(time * 6) % 64
    const train = month * MONTH
    const { camera, width, height, aim } = this
    const pace = still ? 0.5 : clamp(Math.abs(train - this.before) / delta / 40)
    this.before = train
    this.pace = lerp(this.pace, pace, 1 - Math.exp(-delta * 1.6))
    this.train.place(train, time, this.pace)
    this.stand(train, moment)
    film(
      { camera, shadow: this.shot.shadow, width, height, aim },
      screen,
      train,
    )
    this.shot.look = lookAt(month)
    for (const { group, from, to } of this.chunks)
      group.visible = to > month - SIGHT && from < month + SIGHT
    this.sound(month)
    this.stage.draw(this.shot)
    if (!this.ready) {
      this.ready = true
      this.options.onReady()
    } else if (!still) this.balance(delta)
  }

  private stand(train: number, moment: Moment) {
    const { runner, dog } = this
    if (!runner || !dog) return
    const books = CARS[0]
    const deck = spotAt(train + 0.12, 0.35, 1.48)
    runner.pose = 'stand'
    runner.wind.set(-1.6, 0.12, -0.2)
    runner.place(...deck.position.toArray(), deck.yaw, moment)
    const seat = spotAt(frontOf(books, train) - 0.55, 0.55, 1.36)
    dog.place(...seat.position.toArray(), seat.yaw, { ...moment, delta: 100 })
  }

  private sound(month: number) {
    const whole = Math.floor(month)
    if (whole !== this.passed && this.passed >= 0) cue('tick')
    this.passed = whole
    const reached = SECTIONS.filter(({ from }) => month >= from).length
    if (reached !== this.rung && this.rung >= 0) cue('bell')
    this.rung = reached
  }

  private balance(delta: number) {
    this.counted++
    if (delta > 0.021) this.slow++
    if (this.counted < 60) return
    if (this.slow > 30 && this.quality > 0.55) {
      this.quality *= 0.84
      this.measure()
    }
    this.counted = 0
    this.slow = 0
  }
}
