import { dogParts } from '../../../../-components/story/dog-figure'
import type { Drawing } from '../../../../-components/story/figure-worker'
import {
  type Pose,
  runnerParts,
} from '../../../../-components/story/runner-figure'
import { type Part, meshParts } from '../../../../-components/story/sdf'

import { CRANK_POSES, REACH } from './measures'

const UPPER = 0.29
const FORE = 0.28
const SHOULDER = [0.075, 1.482] as const

for (let i = 0; i < CRANK_POSES; i++) {
  const { parts, neck } = runnerParts(crankPose(i / CRANK_POSES))
  send(`crank${i}`, parts, neck)
}
for (let i = 0; i < 2; i++)
  send(`dogsit${i}`, dogParts('sit', 0.25 + i / 2), [0, 0, 0])
self.postMessage('done')

function crankPose(turn: number): Pose {
  const angle = turn * Math.PI * 2
  const x = REACH.x + Math.sin(angle) * REACH.radius - SHOULDER[0]
  const y = SHOULDER[1] - REACH.y + Math.cos(angle) * REACH.radius
  const far = Math.min(Math.hypot(x, y), (UPPER + FORE) * 0.985)
  const upper = Math.acos(
    (UPPER ** 2 + far ** 2 - FORE ** 2) / (2 * UPPER * far),
  )
  const elbow = Math.acos(
    (UPPER ** 2 + FORE ** 2 - far ** 2) / (2 * UPPER * FORE),
  )
  return {
    lift: 0,
    lean: 0.09 + Math.sin(angle) * 0.03,
    twist: 0,
    nod: 0.02,
    legs: [
      [0.24, 0.12],
      [-0.2, 0.08],
    ],
    arms: [
      [0.3, 1.0],
      [Math.atan2(x, y) - upper, Math.PI - elbow],
    ],
    staff: 0.02,
  }
}

function send(name: string, parts: Part[], neck: Drawing['neck']) {
  const mesh = meshParts(parts)
  self.postMessage({ name, mesh, neck } satisfies Drawing, {
    transfer: [
      mesh.position.buffer,
      mesh.normal.buffer,
      mesh.color.buffer,
      mesh.part.buffer,
      mesh.index.buffer,
    ],
  })
}
