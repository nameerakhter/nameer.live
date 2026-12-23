import * as THREE from 'three'

import type { ClothTarget } from './cloth'
import { createCloth } from './cloth'
import { createPointer } from './pointer'
import { createPrintRoom, type PrintRoom } from './print-room'
import { PRINTS } from './prints'
import type { ScrollPlace } from './scroll-place'
import { createSilkScene } from './silk-scene'

export type Palette = { ground: string; ink: string; wall: string }

const FOV = 30
const MARGIN = 1.13
const LIGHT = new THREE.Vector3(-0.62, 0.55, 0.78)
const SHORT_HEIGHT = 560
const SLOW_FRAME = 0.021

export function createStage(
  canvas: HTMLCanvasElement,
  palettes: readonly Palette[],
  isStill: boolean,
) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
    failIfMajorPerformanceCaveat: true,
  })
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 30)
  const silk = createSilkScene(camera.position)
  const colors = palettes.map(({ ground, ink, wall }) => ({
    ground: toColor(ground),
    ink: toColor(ink),
    wall: toColor(wall),
  }))
  const pointer = createPointer(canvas)

  let cloth = createCloth(2, 2, 1, 1)
  let points = new THREE.DataTexture()
  let room: PrintRoom = createPrintRoom(renderer, 1, false)
  let aspect = 0
  let isShort = false
  let ratio = Math.min(devicePixelRatio, 2)
  let shown = -1
  let beat = 0
  let last = 0
  let age = 0
  let frames = 0
  let slowness = 0

  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas
    renderer.setPixelRatio(ratio)
    renderer.setSize(width, height, false)
    const isNowShort = width > height && height < SHORT_HEIGHT
    const isSameShape = Math.abs(width / height - aspect) < 0.001
    if (isSameShape && isNowShort === isShort) return
    isShort = isNowShort
    aspect = width / height
    camera.aspect = aspect
    camera.updateProjectionMatrix()
    const [columns, rows] = aspect > 1 ? [101, 61] : [57, 85]
    cloth = createCloth(columns, rows, 2 * aspect * MARGIN, 2 * MARGIN)
    cloth.hang(target())
    points.dispose()
    points = new THREE.DataTexture(
      cloth.points,
      columns,
      rows,
      THREE.RGBAFormat,
      THREE.FloatType,
    )
    silk.fitCloth(points, 1 / MARGIN)
    silk.aimLight(LIGHT, Math.max(aspect, 1) * 1.5)
    room.close()
    room = createPrintRoom(renderer, aspect, isShort)
  }

  function target(): ClothTarget {
    const from = Math.floor(shown)
    const f = Math.max(0, shown - from)
    const turning = Math.sin(f * Math.PI)
    const isHero = 1 - clamp(Math.abs(shown) * 3)
    const drop = isStill ? 0 : (1 - clamp((age - 0.15) / 1.5)) ** 3
    const wave = beat - Math.floor(beat)
    return {
      topAngle: Math.PI * (from + smooth(clamp(f / 0.78))),
      bottomAngle: Math.PI * (from + smooth(clamp((f - 0.22) / 0.78))),
      lift: drop * 2.7,
      gather: 0.018 + isHero * 0.055 + turning * 0.12,
      tension: mix(0.5, 0.12, Math.max(turning, drop, isHero * 0.7)),
      wind: 0.5 + isHero * 1.3 + turning * 1.6,
      time: isStill ? 0 : age,
      wave,
      waveStrength: wave > 0.001 && wave < 0.999 ? 26 : 0,
      press: { ...pointer.at, radius: 0.3 },
    }
  }

  function render(now: number, place: ScrollPlace): ScrollPlace {
    const elapsed = last ? (now - last) / 1000 : 1 / 60
    const dt = Math.min(0.05, elapsed)
    last = now
    age += dt
    if (shown < 0) shown = place.stop
    shown = isStill
      ? Math.round(place.stop)
      : approach(shown, place.stop, dt, 5)
    const near = Math.round(shown)
    const isHere = Math.abs(shown - place.stop) < 0.6
    const wanted = isHere ? place.beat : 0
    beat = isStill ? Math.round(wanted) : approach(beat, wanted, dt, 6)

    pointer.settle(dt)
    if (isStill) cloth.hang(target())
    else cloth.advance(target(), dt)
    points.needsUpdate = true

    room.keepAround(near)
    if (frames % 12 === 0) room.prepareNextType(near)
    dressCloth(near, dt)
    const back = 1 + Math.sin((shown - Math.floor(shown)) * Math.PI) * 0.26
    camera.position.z = back / Math.tan(THREE.MathUtils.degToRad(FOV / 2))
    silk.draw(renderer, camera)
    watchSpeed(elapsed)
    return { stop: shown, beat }
  }

  function dressCloth(near: number, dt: number) {
    const from = Math.floor(shown)
    const next = Math.min(PRINTS.length - 1, from + 1)
    const other = near === from ? next : from
    const [even, odd] = near % 2 === 0 ? [near, other] : [other, near]
    dress('Front', even, near, dt)
    dress('Back', odd, near, dt)
    silk.wall
      .copy(colors[from].wall)
      .lerp(colors[next].wall, smooth(clamp((shown - from - 0.25) * 2)))
  }

  function dress(
    side: 'Front' | 'Back',
    index: number,
    near: number,
    dt: number,
  ) {
    const spreads = room.spreadsOf(index)
    const at = index === near ? beat : index < near ? spreads.length : 0
    const a = spreads[Math.floor(at) - 1]
    const b = spreads[Math.floor(at)]
    for (const spread of [a, b]) {
      if (spread?.texture) spread.seen = Math.min(1, spread.seen + dt * 3)
    }
    silk.dress(side, {
      ...colors[index],
      type: room.type(index),
      wave: at - Math.floor(at),
      a,
      b,
    })
  }

  function watchSpeed(elapsed: number) {
    frames++
    slowness += (elapsed - slowness) * 0.03
    if (frames < 150 || slowness < SLOW_FRAME || ratio <= 1) return
    ratio = Math.max(1, ratio * 0.8)
    frames = 0
    slowness = 0
    resize()
  }

  function dispose() {
    room.close()
    points.dispose()
    silk.dispose()
    renderer.dispose()
  }

  return { pointer, resize, render, dispose }
}

function clamp(n: number) {
  return Math.min(1, Math.max(0, n))
}

function smooth(n: number) {
  return n * n * (3 - 2 * n)
}

function mix(a: number, b: number, t: number) {
  return a + (b - a) * t
}

function approach(from: number, to: number, dt: number, rate: number) {
  const next = from + (to - from) * (1 - Math.exp(-dt * rate))
  return Math.abs(to - next) < 0.0006 ? to : next
}

function toColor(css: string) {
  return new THREE.Color().setStyle(css, THREE.LinearSRGBColorSpace)
}
