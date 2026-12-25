import type * as THREE from 'three'

import { clamp, lerp, smooth } from '../../../../-components/story/math'
import type { Shot } from '../../../../-components/story/types'
import { type Leg, LEGS, legAt } from '../journey'

import { groundAt } from './land'
import { spotAt } from './line'
import { CARS, WAGON, frontOf, sidingOffset } from './sidings'

const BLEND = 0.34

type Frame = {
  camera: THREE.PerspectiveCamera
  shadow: Shot['shadow']
  width: number
  height: number
  aim: { x: number; y: number }
}

export function film(
  { camera, shadow, width, height, aim }: Frame,
  screen: number,
  train: number,
) {
  const aspect = width / height
  const index = legAt(screen)
  const leg = LEGS[index]
  const next = LEGS[index + 1]
  const before = LEGS[index - 1]
  const toNext = next ? smooth(leg.end - BLEND, leg.end + BLEND, screen) : 0
  const fromLast = before
    ? 1 - smooth(leg.start - BLEND, leg.start + BLEND, screen)
    : 0
  const other = toNext > 0 ? next : before
  const amount = toNext > 0 ? toNext : fromLast
  const a = framing(leg, train, screen)
  const b = other ? framing(other, train, screen) : a
  const mix = (key: keyof typeof a) => lerp(a[key], b[key], amount)
  const tall = aspect < 1
  const shown = mix('shown')
  const low = !tall && height <= 640
  const squat = tall || low ? 0 : clamp((1.6 - aspect) / 0.27)
  const along =
    mix('along') - mix('back') * (tall ? 3 : squat * 3 * mix('wide'))
  const focus = spotAt(train + along, mix('side'), mix('lift')).position
  const yaw = mix('yaw') + aim.x * 0.05
  const pitch = mix('pitch') + aim.y * 0.025
  const back = tall
    ? 1.12 + mix('wide') * 0.36
    : 1 + mix('wide') * squat * 0.12 + (low && height < 450 ? 0.25 : 0)
  const distance = mix('distance') * back
  camera.fov = tall ? 38 : 30
  camera.position.set(
    focus.x + Math.sin(yaw) * Math.cos(pitch) * distance,
    focus.y + Math.sin(pitch) * distance,
    focus.z + Math.cos(yaw) * Math.cos(pitch) * distance,
  )
  camera.position.y = Math.max(
    camera.position.y,
    groundAt(camera.position.x, camera.position.z) + 2.5,
  )
  camera.lookAt(focus)
  camera.aspect = aspect
  const x = tall || low ? 0 : -shown * width * 0.17
  const rise = low
    ? lerp(0.27, 0.2, clamp((height - 390) / 200))
    : 0.21 + mix('wide') * (height < 700 ? 0.13 : 0.05)
  const y = tall || low ? shown * height * rise : 0
  camera.setViewOffset(width, height, x, y, width, height)
  camera.updateProjectionMatrix()
  shadow.center.copy(focus)
  shadow.size = clamp(distance * 0.9, 24, 70)
}

function framing(leg: Leg, train: number, screen: number) {
  const { view, wagon, ticket, section } = leg
  const beside = section && CARS.some((c) => c.section === section && c.siding)
  const base = {
    ...view,
    side: 0,
    shown: ticket || leg.id === 'today' ? 1 : 0,
    wide: beside && !wagon ? 1 : 0,
    back:
      (beside && !wagon && leg.id !== 'taxida') || leg.id === 'today' ? 1 : 0,
  }
  if (!wagon) {
    const shown = leg.id === 'start' ? 1.35 : base.shown
    return { ...base, shown, yaw: view.yaw + sway(leg, screen) }
  }
  const car = CARS.find((entry) => entry.wagon === wagon)
  if (!car) return base
  const front = frontOf(car, train)
  return {
    ...base,
    yaw: view.yaw + sway(leg, screen) * 0.6,
    along: front - WAGON / 2 - train,
    side: car.siding ? sidingOffset(car.siding, front - WAGON / 2) : 0,
  }
}

const sway = (leg: Leg, screen: number) =>
  (0.5 - clamp((screen - leg.start) / leg.screens)) * 0.2
