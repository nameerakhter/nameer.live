import * as THREE from 'three'

import {
  inkInstances,
  inkMesh,
} from '../../../../-components/story/ink-material'
import {
  type Bank,
  blossom,
  boulder,
  clouds,
  deodar,
  land,
  matrix,
  tuft,
} from '../../../../-components/story/kit'
import {
  fbm,
  lerp,
  random,
  ridged,
  smooth,
} from '../../../../-components/story/math'
import { OPEN_TRACK } from '../timeline'

import { MONTH, seeded, spotAt, trackY, trackZ, xAt } from './line'
import { fieldTint, inFlower, isSnowy, treeTint } from './seasons'

const BACK = 15
const FRONT = 10
const TERRACE = 7
const COLUMNS = 7
const BED = 0.42

const GAPS = OPEN_TRACK.map(({ from, to }) => ({
  from: xAt(from * MONTH),
  to: xAt(to * MONTH),
}))

const EDGES = [
  -150,
  -110,
  ...Array.from({ length: 8 }, (_, i) => -BACK - (8 - i) * TERRACE),
  -BACK,
  FRONT,
  ...Array.from({ length: 7 }, (_, i) => FRONT + (i + 1) * TERRACE),
]

export function groundAt(x: number, z: number) {
  const d = z - trackZ(x)
  const hills = smooth(-70, -150, d)
  const rough = (fbm(x * 0.05, z * 0.05) - 0.5) * (1 + hills * 14)
  const steps = d < 0 ? climb(-d - BACK) : -stairs(d - FRONT) * 2
  const near = smooth(FRONT - 7, BACK + 4, Math.abs(d))
  const ravine = GAPS.reduce(
    (deep, gap) =>
      Math.max(
        deep,
        smooth(gap.from + 1, gap.from + 15, x) *
          (1 - smooth(gap.to - 15, gap.to - 1, x)),
      ),
    0,
  )
  return (
    trackY(x) - BED + steps + rough * near - ravine * 27 * (1 - hills * 0.7)
  )
}

export function fields(month: number) {
  const rnd = seeded(month, 1)
  const position: number[] = []
  const normal: number[] = []
  const tint: number[] = []
  const part: number[] = []
  const index: number[] = []
  const color = new THREE.Color()
  for (let band = 0; band < EDGES.length - 1; band++) {
    const from = EDGES[band]
    const to = EDGES[band + 1]
    const bed = from === -BACK
    const rows = rowsOf(from, to)
    color.setHex(fieldTint(month, bed ? 0 : rnd()))
    const base = position.length / 3
    for (const row of rows)
      for (let i = 0; i <= COLUMNS; i++) {
        const x = xAt((month + i / COLUMNS) * MONTH)
        const z = trackZ(x) + row
        const e = 0.35
        const gx = (groundAt(x - e, z) - groundAt(x + e, z)) / (2 * e)
        const gz = (groundAt(x, z - e) - groundAt(x, z + e)) / (2 * e)
        const l = Math.hypot(gx, 1, gz)
        position.push(x, groundAt(x, z), z)
        normal.push(gx / l, 1 / l, gz / l)
        tint.push(color.r, color.g, color.b)
        part.push((month % 7) * 40 + band * 2)
      }
    for (let j = 0; j < rows.length - 1; j++)
      for (let i = 0; i < COLUMNS; i++) {
        const a = base + j * (COLUMNS + 1) + i
        const b = a + COLUMNS + 1
        index.push(a, b, a + 1, b, b + 1, a + 1)
      }
  }
  const geometry = new THREE.BufferGeometry()
  const add = (name: string, values: number[], size: number) =>
    geometry.setAttribute(name, new THREE.Float32BufferAttribute(values, size))
  add('position', position, 3)
  add('normal', normal, 3)
  add('tint', tint, 3)
  add('part', part, 1)
  geometry.setIndex(index)
  return inkMesh(geometry, { id: 100, detail: 'ground', detailScale: 0.6 })
}

export function plants(months: readonly number[]) {
  const group = new THREE.Group()
  const trees: THREE.Matrix4[] = []
  const treeColors: number[] = []
  const grass: THREE.Matrix4[] = []
  const grassColors: number[] = []
  const flowers: THREE.Matrix4[] = []
  const stones: THREE.Matrix4[] = []
  for (const month of months) {
    const rnd = seeded(month, 2)
    for (let i = 0; i < 15; i++) {
      const x = xAt((month + rnd()) * MONTH)
      const back = rnd() < 0.86
      const d = back ? -31 - rnd() ** 1.4 * 78 : 33 + rnd() * 24
      const z = trackZ(x) + d
      const s = 3.4 + rnd() * 3.4
      if (fbm(x * 0.05 + 3, z * 0.05) < 0.4) continue
      trees.push(
        matrix(
          [x, groundAt(x, z) - 0.2, z],
          [s * 0.75, s * 1.6, s * 0.75],
          [0, rnd() * 6, 0],
        ),
      )
      treeColors.push(treeTint(month, rnd()))
    }
    const lush = isSnowy(month) ? 8 : 34
    for (let i = 0; i < lush; i++) {
      const x = xAt((month + rnd()) * MONTH)
      const near = rnd() < 0.7
      const d = near ? FRONT - 0.6 + rnd() * 9 : -BACK - rnd() * 16
      const z = trackZ(x) + d
      const y = groundAt(x, z)
      const s = 0.5 + rnd() * 0.6
      if (Math.abs(y - trackY(x)) > 10) continue
      grass.push(matrix([x, y - 0.05, z], s, [0, rnd() * 6, 0]))
      grassColors.push(treeTint(month, rnd()))
      if (inFlower(month))
        flowers.push(
          matrix([x, y + s * 0.95, z], 0.18 + rnd() * 0.1, [0.5, rnd() * 6, 0]),
        )
      if (i % 11 === 0)
        stones.push(
          matrix([x + 1, groundAt(x + 1, z), z], 0.3 + rnd() * 0.5, [
            0,
            rnd() * 6,
            0,
          ]),
        )
    }
  }
  group.add(
    inkInstances(
      deodar(2, 6),
      trees,
      { id: 640, detail: 'leaf', detailScale: 0.6 },
      treeColors,
    ),
    inkInstances(
      tuft(4),
      grass,
      { flat: true, fine: true, sway: 0.06 },
      grassColors,
    ),
    inkInstances(boulder(3), stones, { color: 0xc9bbea, id: 660 }),
  )
  if (flowers.length)
    group.add(
      inkInstances(
        blossom(),
        flowers,
        { flat: true, fine: true, sway: 0.1 },
        [0xffe23d, 0xffc91f, 0xfff07a],
      ),
    )
  return group
}

export function mountains(from: number, to: number) {
  const height = (x: number, z: number) => {
    const d = z - trackZ(x)
    return (
      trackY(x) +
      ridged(x * 0.0052 + 5, z * 0.006 + 1, 6) * 128 * smooth(-170, -330, d) -
      8
    )
  }
  return land(
    height,
    [from - 340, to + 420, -430, -140],
    [Math.round((to - from) / 4.5), 80],
    { color: 0xfff6ec, second: 0x8791dc, detail: 'rock', detailScale: 9 },
    (x, z) => smooth(74, 40, height(x, z) - trackY(x)),
  )
}

export function skyClouds(from: number, to: number) {
  const rnd = random(14)
  const banks: Bank[] = []
  for (let x = from - 200; x < to + 300; x += 62) {
    const at = x + rnd() * 26
    banks.push({
      x: at,
      y: trackY(at) + 74 + rnd() * 26,
      z: -230,
      size: 15 + rnd() * 10,
      spread: 30 + rnd() * 14,
    })
  }
  return clouds(banks, 14, { color: 0xffffff })
}

export function stream(from: number, to: number) {
  const middle = spotAt(((from + to) / 2) * MONTH).position
  const shape = new THREE.PlaneGeometry(24, 190, 14, 60).rotateX(-Math.PI / 2)
  const position = shape.getAttribute('position')
  for (let i = 0; i < position.count; i++) {
    const z = middle.z + position.getZ(i) - 15
    const x =
      middle.x +
      position.getX(i) * lerp(0.4, 1, smooth(-90, 60, z)) +
      Math.sin(z * 0.06) * 4
    position.setXYZ(i, x, groundAt(middle.x, z) + 1.1, z)
  }
  shape.computeVertexNormals()
  return inkMesh(shape, {
    color: 0x2fb6c4,
    second: 0xa9ecdf,
    detail: 'water',
    hatch: 0,
    id: 760,
  })
}

function rowsOf(from: number, to: number) {
  const size = to - from
  if (from === -BACK) return split(from, to, 8)
  if (size > 20) return split(from, to, 5)
  const riser = [0, 0.4, 0.8, 0.9, 1]
  return from < 0
    ? riser.map((t) => to - t * size).reverse()
    : riser.map((t) => from + t * size)
}

function split(from: number, to: number, count: number) {
  return Array.from({ length: count + 1 }, (_, i) => lerp(from, to, i / count))
}

function climb(distance: number) {
  const steps = stairs(distance)
  return Math.min(steps, 3) * 1.9 + Math.max(0, steps - 3) * 0.75
}

function stairs(distance: number) {
  if (distance <= 0) return 0
  const at = distance / TERRACE
  return Math.floor(at) + smooth(0.8, 1, at - Math.floor(at))
}
