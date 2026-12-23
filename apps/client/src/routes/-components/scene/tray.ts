import type * as THREE from 'three'

import { CASE_STUDIES } from '../portfolio-data'

import { projectDie } from './dies'
import type { Layout } from './layouts'
import { COUNTER_INK, LOOKS } from './looks'
import { reducedMotion } from './motion'
import { createStamp, type Stamp } from './stamps'

export const COUNTER = 'counter'
const SIZE = 2.3

export function createTray(counterDie: THREE.Texture, { portrait, height }: Layout) {
  const stamps = [
    createStamp({ id: COUNTER, die: counterDie, ink: COUNTER_INK, width: SIZE, height: SIZE, round: true }),
    ...CASE_STUDIES.map(({ id }) =>
      createStamp({ id, die: projectDie(id), ink: LOOKS[id].ink, width: SIZE, height: SIZE, round: LOOKS[id].round }),
    ),
  ]
  stamps.forEach((stamp, i) => {
    if (portrait) stamp.home.set(((i % 4) - 1.5) * 2.4, 0, -height / 2 - (i < 4 ? 6.85 : 2.35))
    else stamp.home.set((i - 3.5) * 2.42, 0, -height / 2 - 2.05)
    stamp.group.position.copy(stamp.home)
  })

  function rattle(x: number, z: number, size: number, held: Stamp | null) {
    let rattling = 0
    for (const stamp of stamps) {
      if (stamp === held) continue
      const dx = stamp.home.x - x
      const dz = stamp.home.z - z
      const distance = Math.hypot(dx, dz)
      const force = (size * 1.9) / (1 + distance * 0.32)
      stamp.hopSpeed += force * (0.8 + Math.random() * 0.5)
      stamp.tiltSpeed.x += (dz / distance) * force * 0.55 + (Math.random() - 0.5) * force * 0.5
      stamp.tiltSpeed.y += (dx / distance) * force * 0.55 + (Math.random() - 0.5) * force * 0.5
      if (force > 0.35) rattling++
    }
    return rattling
  }

  function nudge(id: string, held: Stamp | null) {
    const stamp = stamps.find((item) => item.id === id)
    if (!stamp || stamp === held || reducedMotion.matches) return
    stamp.hopSpeed = 2.6
    stamp.tiltSpeed.set((Math.random() - 0.5) * 2, (Math.random() - 0.5) * 3)
  }

  function update(delta: number, held: Stamp | null) {
    for (const stamp of stamps) if (stamp !== held) settle(stamp, delta)
  }

  return { stamps, rattle, nudge, update }
}

function settle(stamp: Stamp, delta: number) {
  const { group, body, home, tilt, tiltSpeed } = stamp
  stamp.hopSpeed -= 24 * delta
  stamp.hop += stamp.hopSpeed * delta
  if (stamp.hop <= 0) {
    stamp.hop = 0
    stamp.hopSpeed = stamp.hopSpeed < -1 ? -stamp.hopSpeed * 0.28 : 0
  }
  for (const axis of ['x', 'y'] as const) {
    tiltSpeed[axis] += (-tilt[axis] * 210 - tiltSpeed[axis] * 7) * delta
    tilt[axis] += tiltSpeed[axis] * delta
  }
  body.rotation.set(tilt.x, 0, -tilt.y)
  const lift = stamp.radius * (Math.abs(tilt.x) + Math.abs(tilt.y)) * 0.8
  const pull = Math.min(delta * 14, 1)
  group.position.x += (home.x - group.position.x) * pull
  group.position.z += (home.z - group.position.z) * pull
  group.position.y = home.y + stamp.hop + lift
  group.rotation.y *= 1 - Math.min(delta * 10, 1)
}
