import * as THREE from 'three'

import { SUN_LATE, SUN_MORNING, WATER } from './layout'

type Track = readonly (readonly [at: number, ...values: number[]])[]

export type Shot = ReturnType<typeof createShot>

const CAMERA: Track = [
  [0, 0, 24.3, 22.6, 0, 16.6, -14, 50],
  [0.45, -6, 15.6, 11, -19.5, 13.6, -11, 48],
  [0.7, -5, 13.6, 10.4, -17.5, 12, -12, 48],
  [1, 2.5, 3.1, 8.5, -5.6, 4.6, -12, 44],
  [1.24, 0.9, 2.5, 1.6, -4, 3.9, -12, 40],
  [1.62, 0, 23.8, 22.4, 0, 14, -14, 56],
  [1.8, 0, 23.4, 21.4, 0, 14, -14, 56],
  [2, 0, 14.2, 15, 0, 13.6, -20, 62],
  [2.7, 0, 15, 12, 0, 14, -20, 60],
  [3, 6, 13, 8, -1, 12.5, -20, 58],
  [3.7, -5, 12.5, 8, 1, 12, -20, 58],
  [4, 5, 6.9, 10, -4, 7.2, -16, 50],
  [4.7, -3, 8.6, 9, -1, 7.8, -16, 50],
  [5, 9, 27.5, 21, -5, 10, -10, 52],
  [5.7, 4, 28, 23, -3, 11, -10, 52],
  [6, 1.5, 7.4, 0.5, 1.6, 6.4, -14, 48],
  [6.2, 2, 7.6, -0.5, 2.2, 6.6, -14, 47],
  [6.5, 5.5, 10.3, -12.2, 8.05, 9.2, -15.6, 36],
  [6.75, 5.9, 10.1, -12.9, 8.1, 9.15, -15.6, 34],
  [7, 0, 17, 2.6, 0, 0, 0, 44],
  [7.7, 0, 13, 1.6, 0, 0, 0, 42],
  [8, 0, 4, 6, 0, 13, -12, 60],
  [8.7, 0, 2.6, 2, 0, 30, -16, 66],
]
const SUN: Track = [
  [0, 0, 1, 1, 0],
  [0.45, 0.06, 1, 1, 0],
  [0.8, 1, 1.05, 1, 0],
  [1, 1, 0.5, 0.75, 0.35],
  [1.16, 1, 0, 0.42, 0.8],
  [1.4, 1, 0, 0.3, 1],
  [3.72, 1, 0, 0.3, 1],
  [3.76, 0, 0, 0.3, 1],
  [4.05, 0, 0.12, 0.5, 0.55],
  [4.6, 0, 0.9, 0.95, 0.05],
  [5, 0, 1, 1, 0],
  [5.66, 1, 1.05, 1, 0],
  [5.84, 1, 0.9, 0.9, 0.1],
  [6.04, 1, 0.1, 0.5, 0.7],
  [6.24, 1, 0, 0.4, 0.9],
  [7, 1, 0, 0.25, 1],
]
const IGNITE: Track = [
  [1.06, 0],
  [1.12, 2.2],
  [1.28, 4.5],
  [1.62, 72],
  [4.72, 72],
  [4.8, 0],
  [5.74, 0],
  [5.78, 72],
  [6.88, 72],
  [6.9, 0],
  [7.8, 0],
  [8.15, 72],
]
const GLOW: Track = [
  [1.8, 0.1],
  [2, 0.012],
  [3.76, 0.012],
  [4, 0.07],
  [4.5, 0.03],
  [5.8, 0.006],
  [7.6, 0.006],
  [8.1, 0.1],
]
const CRAWL: Track = [
  [1.85, -0.5, 0],
  [2, 0, 1],
  [2.5, 13.6, 1],
  [2.85, 13.6, 1],
  [3, 13.6, 0],
]
const QUERY: Track = [
  [2.85, 0],
  [3, 1],
  [3.76, 1],
  [3.95, 0],
]
const ROUTE: Track = [
  [5.7, 0, 0],
  [5.72, 0, 1],
  [6.02, 0, 1],
  [6.4, 1, 1],
  [6.92, 1, 1],
  [6.94, 1, 0],
]
const SIGNAL: Track = [
  [6.9, 0],
  [7, 1],
  [7.75, 1],
  [7.85, 0],
]
const LEVEL: Track = [
  [3.72, WATER],
  [3.95, 5.4],
  [4.74, 5.4],
  [4.95, WATER],
]
const NAME: Track = [
  [0, 15],
  [0.24, 13],
  [0.4, 0],
]
const FOG: Track = [
  [0, 0.0014],
  [0.6, 0.002],
  [1.1, 0.004],
  [3.9, 0.004],
  [4.2, 0.007],
  [5, 0.0014],
  [5.8, 0.0014],
  [6.3, 0.004],
]
const EXPOSURE: Track = [
  [0, 0.4],
  [0.45, 0.42],
  [0.8, 0.4],
  [1, 0.55],
  [1.2, 1.25],
  [1.62, 1],
  [2, 1.5],
  [3.76, 1.5],
  [4.05, 0.95],
  [4.5, 0.5],
  [5, 0.4],
  [5.66, 0.4],
  [5.84, 0.45],
  [6.04, 1],
  [6.24, 1.3],
  [7, 1.6],
  [7.8, 1.6],
  [8.1, 1],
]
const CROWD = [3.85, 4.85]
const PORTRAIT_FOV = 1.28
const DAY_ZENITH = new THREE.Vector3(0.12, 0.36, 0.9)
const NIGHT_ZENITH = new THREE.Vector3(0.012, 0.024, 0.075)
const DAY_HORIZON = new THREE.Vector3(0.8, 1.05, 1.4)
const NIGHT_HORIZON = new THREE.Vector3(0.16, 0.12, 0.2)
const MORNING = new THREE.Vector3(...SUN_MORNING)
const LATE = new THREE.Vector3(...SUN_LATE)

export function createShot() {
  return {
    eye: new THREE.Vector3(),
    target: new THREE.Vector3(),
    fov: 46,
    sunDir: new THREE.Vector3(),
    sunColor: new THREE.Vector3(),
    skyColor: new THREE.Vector3(),
    zenith: new THREE.Vector3(),
    horizon: new THREE.Vector3(),
    glow: new THREE.Vector3(),
    mix: new THREE.Vector4(),
    crawl: new THREE.Vector2(),
    query: new THREE.Vector4(),
    route: new THREE.Vector2(),
    signal: 0,
    water: WATER,
    crowd: false,
    ignite: 0,
    name: 0,
    fog: 0,
    night: 0,
    exposure: 1,
  }
}

export function readTimeline(t: number, portrait: boolean, shot: Shot) {
  const [ex, ey, ez, tx, ty, tz, fov] = sample(CAMERA, t)
  shot.eye.set(ex, ey, ez)
  shot.target.set(tx, ty, tz)
  shot.fov = portrait ? fov * PORTRAIT_FOV : fov

  const [turn, sun, sky, night] = sample(SUN, t)
  const noon = Math.max(0, 1 - Math.abs(turn - 0.55) * 2)
  shot.sunDir.copy(MORNING).lerp(LATE, turn).normalize()
  shot.sunColor
    .set(1, 0.62 + noon * 0.2, 0.3 + noon * 0.32)
    .multiplyScalar(10 * sun)
  if (turn >= 1) shot.sunColor.y *= 0.8 + 0.2 * sun
  shot.skyColor.set(0.36, 0.56, 1).multiplyScalar(1.7 * sky)
  shot.zenith.copy(DAY_ZENITH).lerp(NIGHT_ZENITH, night)
  shot.horizon.copy(DAY_HORIZON).lerp(NIGHT_HORIZON, night)
  shot.glow
    .set(1, 0.6, 0.3)
    .multiplyScalar(1.4 * Math.max(sun, night > 0 ? 0.12 : 0))
  shot.night = night

  shot.ignite = sample(IGNITE, t)[0]
  const spread = Math.min(1, shot.ignite / 52) ** 1.6
  shot.mix.set(1, (1 - turn) * 0.55, turn * 0.8, sample(GLOW, t)[0] * spread)
  shot.crawl.fromArray(sample(CRAWL, t))
  shot.query.w = sample(QUERY, t)[0]
  shot.route.fromArray(sample(ROUTE, t))
  shot.signal = sample(SIGNAL, t)[0]
  if (portrait) shot.eye.y *= 1 + 0.45 * shot.signal
  shot.water = sample(LEVEL, t)[0]
  shot.crowd = t > CROWD[0] && t < CROWD[1]
  shot.name = sample(NAME, t)[0]
  shot.fog = sample(FOG, t)[0]
  shot.exposure = sample(EXPOSURE, t)[0]
}

function sample(track: Track, t: number) {
  const last = track[track.length - 1]
  if (t <= track[0][0]) return track[0].slice(1)
  if (t >= last[0]) return last.slice(1)
  const i = track.findIndex((key) => key[0] > t)
  const a = track[i - 1]
  const b = track[i]
  const k = THREE.MathUtils.smoothstep(t, a[0], b[0])
  return a.slice(1).map((v, c) => v + (b[c + 1] - v) * k)
}
