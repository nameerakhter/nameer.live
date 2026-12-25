import * as THREE from 'three'

import { cue } from '../../../../../-components/sound/cues'
import type { Drawings } from '../../../../../-components/story/figures'
import { inkMesh } from '../../../../../-components/story/ink-material'
import { random, smooth } from '../../../../../-components/story/math'
import {
  COLOR,
  type Floor,
  ball,
  box,
  colour,
  pencil,
  solid,
  tube,
} from '../parts'

import { drawn } from './chat-forge'

const TOPICS = [
  { x: -3, z: -1.5, color: COLOR.teal },
  { x: 0.2, z: -0.7, color: COLOR.violet },
  { x: 3.2, z: -1.4, color: COLOR.orange },
]
const ASKED = { x: 0.35, z: -0.5 }

const search: Floor = {
  board: 0xffc4c6,
  add(group) {
    const rnd = random(12)
    const pins = TOPICS.flatMap((topic) =>
      Array.from({ length: 13 }, () => {
        const a = rnd() * Math.PI * 2
        const r = Math.sqrt(rnd()) * 1.15
        const pin = solid(
          [
            tube(0.03, 0.7, [0, 0.35, 0], COLOR.night, 8),
            ball(0.15, [0, 0.75, 0], topic.color),
          ],
          0.2,
        )
        pin.position.set(
          topic.x + Math.cos(a) * r,
          0,
          topic.z + Math.sin(a) * r * 0.75,
        )
        return pin
      }),
    )
    const near = [...pins].sort((a, b) => far(a) - far(b)).slice(0, 4)
    const question = solid([
      tube(0.05, 1.5, [0, 0.75, 0], COLOR.night, 8),
      ball(0.26, [0, 1.6, 0], COLOR.lamp),
    ])
    const ring = colour(
      inkMesh(new THREE.RingGeometry(0.94, 1, 48).rotateX(-Math.PI / 2), {
        color: COLOR.ink,
        flat: true,
      }),
    )
    ring.position.set(ASKED.x, 0.03, ASKED.z)
    group.add(...pins, question, ring)
    let asked = false
    return (walked) => {
      const land = smooth(0.2, 0.4, walked)
      if (land > 0.9 && !asked) cue('knock')
      asked = land > 0.9
      question.visible = land > 0.02
      question.position.set(ASKED.x, (1 - land) * 2, ASKED.z)
      ring.visible = land > 0.98
      ring.scale.setScalar(0.05 + smooth(0.4, 0.75, walked) * 0.75)
      near.forEach((pin, i) => {
        const found = smooth(0.5 + i * 0.07, 0.62 + i * 0.07, walked)
        pin.scale.setScalar(1 + found * 0.75)
      })
    }
  },
}

const far = ({ position }: THREE.Object3D) =>
  Math.hypot(position.x - ASKED.x, position.z - ASKED.z)

export function assistantFloors(drawings: Drawings): Floor[] {
  const model: Floor = {
    board: 0xc9e6f7,
    add(group) {
      const giant = new THREE.Group()
      const head = new THREE.Group()
      head.position.set(0, 13.3, -0.2)
      head.add(
        drawn(drawings, 'giantHead'),
        solid(
          [1, -1].flatMap((side) => [
            ball(0.46, [side * 1.12, -0.05, 2.12], COLOR.cream),
            ball(0.24, [side * 1.12, -0.2, 2.44], COLOR.ink),
          ]),
          0,
        ),
      )
      giant.add(drawn(drawings, 'giant'), head)
      giant.scale.setScalar(0.15)
      giant.position.set(-0.9, 0, -0.8)
      giant.rotation.y = 0.35
      const tools = [0, 1, 2].map((i) => {
        const tool = solid([
          box(
            [0.95, 0.62, 0.62],
            [0, 0.31, 0],
            [COLOR.orange, COLOR.teal, COLOR.violet][i],
          ),
          box([1.02, 0.14, 0.7], [0, 0.68, 0], COLOR.cream),
          box([0.4, 0.09, 0.09], [0, 0.95, 0], COLOR.night),
          box([0.09, 0.22, 0.09], [-0.17, 0.85, 0], COLOR.night),
          box([0.09, 0.22, 0.09], [0.17, 0.85, 0], COLOR.night),
        ])
        tool.position.set(2.1 + i * 1.1, 0, -1.3 + i * 0.5)
        return tool
      })
      group.add(pencil(giant), ...tools)
      return (walked, m) => {
        head.rotation.set(
          0.1 + smooth(0.1, 0.5, walked) * 0.3,
          0,
          Math.sin(m.time * 0.5) * 0.03,
        )
        tools.forEach((tool, i) => {
          const called = i === 1 ? smooth(0.5, 0.6, walked) : 0
          tool.position.y = called * (0.28 + Math.sin(m.time * 5) * 0.08)
        })
      }
    },
  }
  return [search, model]
}
