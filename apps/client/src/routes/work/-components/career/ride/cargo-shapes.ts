import * as THREE from 'three'

import { type Piece, block } from '../../../../-components/story/kit'
import { random } from '../../../../-components/story/math'

const CREAM = 0xfff3d6
const YELLOW = 0xffd94d
const VIOLET = 0x7d62c9
const TEAL = 0x35b3a4
const PINK = 0xffa3bd
const SKY = 0x8fc8f4
const NIGHT = 0x3b3a7c
const ORANGE = 0xf5923e

export function books(): Piece[] {
  const paints = [0xe98a5a, TEAL, CREAM, VIOLET, SKY, YELLOW]
  const rnd = random(8)
  const stack = (x: number, z: number, count: number) =>
    Array.from({ length: count }, (_, i): Piece[] => {
      const width = 1.35 + rnd() * 0.4
      const turn = (rnd() - 0.5) * 0.35
      const y = 0.17 + i * 0.34
      return [
        {
          geometry: block([width, 0.3, 1.15], [x, y, z], [0, turn, 0]),
          color: paints[(i + count) % paints.length],
        },
        {
          geometry: block([width - 0.1, 0.18, 1.2], [x, y, z], [0, turn, 0]),
          color: 0xfffaf0,
        },
      ]
    }).flat()
  return [
    ...stack(-1.65, 0, 7),
    ...stack(0, 0.1, 5),
    ...stack(1.65, -0.05, 8),
    {
      geometry: new THREE.CylinderGeometry(0.42, 0.48, 0.34, 14).translate(
        1.65,
        2.9,
        -0.05,
      ),
      color: NIGHT,
    },
    {
      geometry: block([1.3, 0.08, 1.3], [1.65, 3.1, -0.05], [0, 0.6, 0]),
      color: NIGHT,
    },
    { geometry: block([0.06, 0.5, 0.06], [1.1, 2.88, 0.62]), color: YELLOW },
  ]
}

export function safe(): Piece[] {
  const spoke = (turn: number) => ({
    geometry: block([0.95, 0.1, 0.1], [0, 0, 0], [0, 0, turn]).translate(
      -0.25,
      1.25,
      1.12,
    ),
    color: CREAM,
  })
  return [
    { geometry: block([2.7, 2.4, 1.9], [-0.4, 1.3, 0]), color: 0x5f7fd9 },
    { geometry: block([2.2, 1.9, 0.12], [-0.4, 1.3, 0.96]), color: SKY },
    {
      geometry: new THREE.TorusGeometry(0.42, 0.08, 8, 24).translate(
        -0.25,
        1.25,
        1.12,
      ),
      color: YELLOW,
    },
    spoke(0.3),
    spoke(0.3 + Math.PI / 3),
    spoke(0.3 + (Math.PI * 2) / 3),
    ...[0.7, 1.9].map((y) => ({
      geometry: block([0.2, 0.4, 0.2], [-1.58, y, 1]),
      color: YELLOW,
    })),
    {
      geometry: block([1.7, 1.08, 0.08], [1.75, 0.85, 0.5], [-0.24, -0.2, 0.1]),
      color: YELLOW,
    },
    {
      geometry: block([1.72, 0.2, 0.1], [1.72, 1.08, 0.46], [-0.24, -0.2, 0.1]),
      color: NIGHT,
    },
  ]
}

export function doors(): Piece[] {
  const paints = [TEAL, 0xe8574a, YELLOW, 0x5f7fd9, PINK, VIOLET, 0x57b45e]
  const door = (x: number, z: number, height: number, color: number) => [
    {
      geometry: block([0.98, height, 0.2], [x, height / 2, z]),
      color: CREAM,
    },
    {
      geometry: block(
        [0.76, height - 0.2, 0.1],
        [x, height / 2 - 0.08, z + 0.09],
      ),
      color,
    },
    {
      geometry: block([0.1, 0.1, 0.1], [x + 0.26, height * 0.45, z + 0.17]),
      color: NIGHT,
    },
  ]
  return [
    ...[0, 1, 2, 3].flatMap((i) =>
      door(-1.5 + i * 1.02, -0.6, 2.9 - (i % 2) * 0.25, paints[i + 3]),
    ),
    ...[0, 1, 2, 3, 4].flatMap((i) =>
      door(-2.05 + i * 1.03, 0.35, 1.95 + (i % 3) * 0.16, paints[i]),
    ),
  ]
}

export function files(): Piece[] {
  const cabinet = (x: number, color: number) => [
    { geometry: block([1.1, 2.3, 1.3], [x, 1.15, 0]), color },
    ...[0.42, 1.14, 1.86].flatMap((y, i) => [
      {
        geometry: block([0.94, 0.6, 0.14], [x, y, 0.66 + (i === 1 ? 0.2 : 0)]),
        color: CREAM,
      },
      {
        geometry: block([0.36, 0.1, 0.1], [x, y, 0.78 + (i === 1 ? 0.2 : 0)]),
        color: NIGHT,
      },
    ]),
  ]
  const bars = [0.6, 1.05, 0.85, 1.5].map((height, i) => ({
    geometry: block(
      [0.3, height, 0.3],
      [0.95 + i * 0.4, height / 2 + 0.4, 0.2],
    ),
    color: [YELLOW, PINK, ORANGE, 0xe8574a][i],
  }))
  const papers = [0, 1, 2, 3, 4].map((i) => ({
    geometry: block(
      [1.0, 0.16, 0.9],
      [-1.5 + i * 0.02, 2.4 + i * 0.17, 0],
      [0, i * 0.4, 0],
    ),
    color: i % 2 ? 0xffe39a : 0xfffaf0,
  }))
  return [
    ...cabinet(-1.5, TEAL),
    ...cabinet(-0.3, 0x5f7fd9),
    ...papers,
    { geometry: block([2.1, 0.4, 1.2], [1.55, 0.2, 0]), color: VIOLET },
    ...bars,
  ]
}

export function sundial(): Piece[] {
  const wedge = new THREE.Shape()
  wedge.moveTo(-1.5, 0)
  wedge.lineTo(1.5, 0)
  wedge.lineTo(1.5, 2.9)
  wedge.closePath()
  const steps = Array.from({ length: 11 }, (_, i) => ({
    geometry: block([0.3, 0.1, 0.62], [-1.3 + i * 0.27, 0.26 + i * 0.26, 0]),
    color: CREAM,
  }))
  const marks = Array.from({ length: 9 }, (_, i) => {
    const angle = Math.PI + ((i + 0.5) / 9) * Math.PI
    return {
      geometry: block(
        [0.3, 0.05, 0.05],
        [Math.cos(angle) * 1.34 + 0.7, Math.sin(angle) * 1.34 + 1.6, 0.96],
        [0, 0, angle],
      ),
      color: NIGHT,
    }
  })
  return [
    {
      geometry: new THREE.ExtrudeGeometry(wedge, {
        depth: 0.5,
        bevelEnabled: false,
      }).translate(0, 0, -0.25),
      color: 0xffa08a,
    },
    ...steps,
    {
      geometry: new THREE.ExtrudeGeometry(ringShape(), {
        depth: 0.3,
        bevelEnabled: false,
        curveSegments: 20,
      }).translate(0.7, 1.6, 0.62),
      color: CREAM,
    },
    ...marks,
    {
      geometry: new THREE.ConeGeometry(0.42, 0.5, 12).translate(1.42, 3.55, 0),
      color: YELLOW,
    },
    { geometry: block([0.5, 0.5, 0.5], [1.42, 3.1, 0]), color: CREAM },
  ]
}

function ringShape() {
  const ring = new THREE.Shape()
  ring.absarc(0, 0, 1.56, Math.PI, Math.PI * 2, false)
  ring.absarc(0, 0, 1.12, Math.PI * 2, Math.PI, true)
  ring.closePath()
  return ring
}

export function roundTree(): Piece[] {
  const leaf = [0x2a9d74, 0x57b45e, 0x178a78]
  const blobs = [
    [0, 2.7, 0, 1.0],
    [-0.95, 2.3, 0.1, 0.8],
    [0.95, 2.35, 0, 0.82],
    [-0.4, 3.2, -0.1, 0.72],
    [0.5, 3.15, 0.1, 0.7],
  ]
  return [
    { geometry: block([2.2, 0.7, 1.5], [0, 0.35, 0]), color: ORANGE },
    {
      geometry: new THREE.CylinderGeometry(0.2, 0.34, 1.6, 9).translate(
        0,
        1.4,
        0,
      ),
      color: 0x8a4a7a,
    },
    ...blobs.map(([x, y, z, r], i) => ({
      geometry: new THREE.IcosahedronGeometry(r, 3).translate(x, y, z),
      color: leaf[i % leaf.length],
    })),
  ]
}

export function tents(): Piece[] {
  const tent = (x: number, z: number, size: number, color: number): Piece[] => [
    {
      geometry: new THREE.ConeGeometry(size, size * 1.15, 4)
        .rotateY(Math.PI / 4)
        .translate(x, size * 0.58, z),
      color,
    },
    {
      geometry: block([0.06, 0.7, 0.06], [x, size * 1.15 + 0.3, z]),
      color: NIGHT,
    },
    {
      geometry: block([0.5, 0.28, 0.04], [x + 0.27, size * 1.15 + 0.5, z]),
      color: color === CREAM ? ORANGE : YELLOW,
    },
  ]
  return [
    ...tent(-1.75, -0.1, 1.25, ORANGE),
    ...tent(0.05, 0.1, 1.45, CREAM),
    ...tent(1.8, -0.1, 1.2, VIOLET),
  ]
}
