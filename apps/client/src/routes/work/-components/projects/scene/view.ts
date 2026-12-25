import type * as THREE from 'three'

import { lerp } from '../../../../-components/story/math'

import { EYE_HEIGHT, INSIDE, REST, ROLL } from './measures'

export type Place = { x: number; y: number; unit: number }

const FAR = REST - ROLL.z

export function restPlace(anchor: Element): Place {
  const { left, top, width } = anchor.getBoundingClientRect()
  return { x: left, y: top, unit: width }
}

export function insidePlace({ left, top, width, height }: DOMRect): Place {
  return {
    x: left + width / 2,
    y: top + height / 2,
    unit: height / ROLL.height,
  }
}

export function aim(
  camera: THREE.PerspectiveCamera,
  size: { width: number; height: number },
  rest: Place,
  inside: Place | undefined,
  amount: number,
  sway: { x: number; y: number },
) {
  const { width, height } = size
  const slope = (unit: number, distance: number) => height / unit / 2 / distance
  const wide = slope(rest.unit, REST)
  const close = inside ? slope(inside.unit, INSIDE) : wide
  const distance = FAR * (INSIDE / FAR) ** amount
  const tangent = lerp(wide, close, amount ** 2)
  const calm = 1 - amount
  const x = sway.x * calm
  const y = sway.y * calm
  const unit = height / 2 / tangent / Math.max(0.5, distance + ROLL.z)
  const centre = {
    x: lerp(rest.x, inside?.x ?? rest.x, amount) + x * unit,
    y: lerp(rest.y, inside?.y ?? rest.y, amount) - y * unit,
  }
  camera.aspect = width / height
  camera.fov = (Math.atan(tangent) * 360) / Math.PI
  camera.position.set(x, EYE_HEIGHT + y, ROLL.z + distance)
  camera.lookAt(x, EYE_HEIGHT + y, -100)
  camera.setViewOffset(
    width,
    height,
    width / 2 - centre.x,
    height / 2 - centre.y,
    width,
    height,
  )
}
