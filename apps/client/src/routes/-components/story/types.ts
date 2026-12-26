import type * as THREE from 'three'

import type { Free } from './framing'

export type Look = {
  sky: readonly [number, number, number]
  horizon: number
  sunColor: number
  sun: readonly [number, number, number]
  shade: number
  ink: number
  fogColor: number
  fog: readonly [number, number, number]
  light: readonly [number, number, number]
  rain?: number
}

export type Moment = {
  progress: number
  time: number
  twos: number
  delta: number
  speed: number
  pointer: { x: number; y: number; active: boolean }
  aspect: number
  /** The canvas height and its free area in pixels. Only the story sets it. */
  view?: { height: number; free: Free }
}

export type Shot = {
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
  look: Look
  shadow: { center: THREE.Vector3; size: number }
  /** What must stay whole in the free area on upright screens. Update it in
   * `update`. Without it the picture is only centred in that area. */
  subject?: THREE.Box3
  update: (moment: Moment) => void
}
