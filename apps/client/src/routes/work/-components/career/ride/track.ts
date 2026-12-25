import * as THREE from 'three'

import {
  inkInstances,
  inkMesh,
} from '../../../../-components/story/ink-material'
import { block, matrix } from '../../../../-components/story/kit'
import { type Span, SECTIONS } from '../timeline'

import { MONTH, bend, spotAt } from './line'
import { LINE_END, SIDINGS, sidingOffset } from './sidings'

type Offset = (distance: number) => number
type Point = readonly [side: number, lift: number]

const GAUGE = 0.62
const STONES = 0xcdbfe6
const RAIL = 0x4a4688
const straight: Offset = () => 0

const HEAD: readonly Point[] = [
  [-0.07, 0],
  [-0.07, 0.2],
  [0.07, 0.2],
  [0.07, 0],
]
const MOUND: readonly Point[] = [
  [-1.75, -0.42],
  [-1.3, -0.08],
  [1.3, -0.08],
  [1.75, -0.42],
]

export function tracks(from: number, to: number) {
  const group = new THREE.Group()
  const railEnd = Math.min(to, LINE_END)
  if (railEnd > from) {
    lay(group, from, railEnd, straight)
    mainColors(from, railEnd).forEach(({ span, color }, i) =>
      group.add(
        inkMesh(sweep(MOUND, span.from, span.to, straight), {
          color,
          id: 300 + (i % 5) * 6,
        }),
      ),
    )
  }
  if (to > LINE_END)
    group.add(sleepers(Math.max(from, LINE_END), to, straight, 1.35))
  for (const siding of SIDINGS) {
    const start = Math.max(from, siding.from)
    const end = Math.min(railEnd, siding.to)
    if (end - start < 0.5) continue
    const offset = (distance: number) => sidingOffset(siding, distance)
    lay(group, start, end, offset)
    group.add(
      inkMesh(sweep(MOUND, start, end, offset, -0.02), {
        color: siding.section.job.ballast,
        id: 350,
      }),
    )
  }
  return group
}

export function viaduct({ from, to }: Span) {
  const arches = Math.round(to - from)
  const shape = new THREE.Shape()
  const length = arches * MONTH
  const top = -0.42
  const bottom = -34
  shape.moveTo(0, bottom)
  shape.lineTo(length, bottom)
  for (let x = length; x >= 0; x -= 3.5) shape.lineTo(x, top)
  shape.closePath()
  for (let i = 0; i < arches; i++) {
    const left = i * MONTH + 1.6
    const right = (i + 1) * MONTH - 1.6
    const radius = (right - left) / 2
    const spring = -3 - radius
    const hole = new THREE.Path()
    hole.moveTo(left, bottom + 0.5)
    hole.lineTo(right, bottom + 0.5)
    hole.lineTo(right, spring)
    hole.absarc((left + right) / 2, spring, radius, 0, Math.PI, false)
    hole.closePath()
    shape.holes.push(hole)
  }
  const wall = new THREE.ExtrudeGeometry(shape, {
    depth: 4,
    bevelEnabled: false,
    curveSegments: 18,
  }).translate(0, 0, -2)
  const group = new THREE.Group()
  group.add(
    inkMesh(bend(wall, from * MONTH), {
      color: 0xffc9a8,
      id: 420,
      detail: 'wall',
      detailScale: 0.8,
    }),
  )
  for (const side of [-2.1, 2.1])
    group.add(
      inkMesh(
        sweep(
          [
            [side - 0.25, -0.6],
            [side - 0.25, 0.35],
            [side + 0.25, 0.35],
            [side + 0.25, -0.6],
          ],
          from * MONTH,
          to * MONTH,
          straight,
        ),
        { color: 0xfff3d6, id: 430 },
      ),
    )
  return group
}

export function buffer(distance: number) {
  const group = new THREE.Group()
  const pieces = [
    inkMesh(block([0.3, 1.1, 0.3], [0, 0.5, -0.62]), { color: 0x7d62c9 }),
    inkMesh(block([0.3, 1.1, 0.3], [0, 0.5, 0.62]), { color: 0x7d62c9 }),
    inkMesh(block([0.35, 0.45, 2.4], [0, 1.1, 0]), { color: 0xffd94d }),
  ]
  group.add(...pieces)
  const { position, yaw } = spotAt(distance)
  group.position.copy(position)
  group.rotation.y = yaw
  return group
}

function lay(group: THREE.Group, from: number, to: number, offset: Offset) {
  group.add(sleepers(from, to, offset, 0.95))
  for (const side of [-GAUGE, GAUGE])
    group.add(
      inkMesh(
        sweep(
          HEAD.map(([x, y]) => [x + side, y + 0.06] as const),
          from,
          to,
          offset,
        ),
        { color: RAIL, id: 330, hatch: 0 },
      ),
    )
}

function sleepers(from: number, to: number, offset: Offset, gap: number) {
  const matrices: THREE.Matrix4[] = []
  for (let n = Math.ceil(from / gap); n * gap < to; n++) {
    const { position, yaw } = spotAt(n * gap, offset(n * gap), -0.02)
    matrices.push(matrix([position.x, position.y, position.z], 1, [0, yaw, 0]))
  }
  return inkInstances(
    block([0.34, 0.16, 2.1], [0, 0, 0]),
    matrices,
    { hatch: 0.3, id: 310 },
    [0x9a5a6a, 0x8a4a7a, 0xa8654f],
  )
}

function mainColors(from: number, to: number) {
  const cuts = [
    from,
    to,
    ...SECTIONS.flatMap((section) => [section.from, section.to]).map(
      (month) => month * MONTH,
    ),
  ]
    .filter((cut) => cut >= from && cut <= to)
    .sort((a, b) => a - b)
  return cuts.slice(1).flatMap((end, i) => {
    const start = cuts[i]
    if (end - start < 0.01) return []
    const middle = (start + end) / 2 / MONTH
    const owner = SECTIONS.find(
      (section) =>
        !section.side && section.from <= middle && section.to >= middle,
    )
    return [
      {
        span: { from: start, to: end },
        color: owner?.job.ballast ?? STONES,
      },
    ]
  })
}

function sweep(
  profile: readonly Point[],
  from: number,
  to: number,
  offset: Offset,
  lift = 0,
) {
  const steps = Math.max(1, Math.ceil((to - from) / 1.4))
  const position: number[] = []
  const index: number[] = []
  const rings = Array.from({ length: steps + 1 }, (_, i) => {
    const distance = from + ((to - from) * i) / steps
    return profile.map(
      ([side, height]) =>
        spotAt(distance, side + offset(distance), height + lift).position,
    )
  })
  for (let face = 0; face < profile.length - 1; face++) {
    const base = position.length / 3
    rings.forEach((ring) =>
      position.push(...ring[face].toArray(), ...ring[face + 1].toArray()),
    )
    for (let i = 0; i < steps; i++) {
      const a = base + i * 2
      index.push(a, a + 2, a + 1, a + 1, a + 2, a + 3)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(position, 3),
  )
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  return geometry
}
