import * as THREE from 'three'

import { random } from '../../../../-components/story/math'

export const MONTH = 14
const STEP = 0.5
const X_FROM = -120
const X_TO = 1700

export type Spot = {
  position: THREE.Vector3
  tangent: THREE.Vector3
  normal: THREE.Vector3
  yaw: number
  pitch: number
}

const planZ = (x: number) =>
  15 * Math.sin(x * 0.024 + 0.4) + 3 * Math.sin(x * 0.06)
const planY = (x: number) => 0.035 * x + 0.8 * Math.sin(x * 0.03)

const LENGTHS = measure()

export const trackZ = planZ
export const trackY = planY

export function xAt(distance: number) {
  let low = 0
  let high = LENGTHS.length - 1
  while (high - low > 1) {
    const middle = (low + high) >> 1
    if (LENGTHS[middle] <= distance) low = middle
    else high = middle
  }
  const part = (distance - LENGTHS[low]) / (LENGTHS[high] - LENGTHS[low])
  return X_FROM + (low + part) * STEP
}

export function spotAt(distance: number, side = 0, lift = 0): Spot {
  const x = xAt(distance)
  const dz = (planZ(x + 0.05) - planZ(x - 0.05)) * 10
  const dy = (planY(x + 0.05) - planY(x - 0.05)) * 10
  const flat = Math.hypot(1, dz)
  const tangent = new THREE.Vector3(1, dy, dz).normalize()
  const normal = new THREE.Vector3(-dz / flat, 0, 1 / flat)
  return {
    position: new THREE.Vector3(x, planY(x) + lift, planZ(x)).addScaledVector(
      normal,
      side,
    ),
    tangent,
    normal,
    yaw: -Math.atan2(dz, 1),
    pitch: Math.atan2(dy, flat),
  }
}

export function bend(geometry: THREE.BufferGeometry, start: number) {
  const position = geometry.getAttribute('position')
  for (let i = 0; i < position.count; i++) {
    const spot = spotAt(
      start + position.getX(i),
      position.getZ(i),
      position.getY(i),
    )
    position.setXYZ(i, ...spot.position.toArray())
  }
  geometry.computeVertexNormals()
  return geometry
}

export function placed(
  object: THREE.Object3D,
  distance: number,
  side = 0,
  lift = 0,
) {
  const spot = spotAt(distance, side, lift)
  object.position.copy(spot.position)
  object.rotation.set(0, spot.yaw, 0)
  return object
}

export const seeded = (month: number, salt: number) =>
  random(month * 7919 + salt * 104729 + 17)

function measure() {
  const count = Math.round((X_TO - X_FROM) / STEP) + 1
  const lengths = new Float64Array(count)
  for (let i = 1; i < count; i++) {
    const a = X_FROM + (i - 1) * STEP
    const b = a + STEP
    lengths[i] =
      lengths[i - 1] +
      Math.hypot(STEP, planZ(b) - planZ(a), planY(b) - planY(a))
  }
  const zero = lengths[Math.round(-X_FROM / STEP)]
  return lengths.map((length) => length - zero)
}
