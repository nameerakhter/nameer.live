import type * as THREE from 'three'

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
  line?: number
}

export type Moment = {
  progress: number
  time: number
  twos: number
  delta: number
  speed: number
  pointer: { x: number; y: number; active: boolean }
  aspect: number
}

export type Shot = {
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
  look: Look
  shadow: { center: THREE.Vector3; size: number }
  update: (moment: Moment) => void
}
