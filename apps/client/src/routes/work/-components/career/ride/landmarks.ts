import * as THREE from 'three'

import { Cab } from '../../../../-components/story/cab'
import { inkMesh } from '../../../../-components/story/ink-material'
import {
  type Piece,
  assemble,
  block,
  gable,
} from '../../../../-components/story/kit'

import { groundAt } from './land'
import { placed, seeded, spotAt } from './line'

const CREAM = 0xfff3d6
const NIGHT = 0x3b3a7c
const WALLS = [CREAM, 0xffc4c6, 0xffe39a, 0xb9dcf8, 0xb9ead2]
const ROOFS = [0x35b3a4, 0xb2476b, 0x7d62c9]

export function landmark(id: string, start: number) {
  switch (id) {
    case 'upes':
      return standing(college(), start + 21, -11)
    case 'plutosone':
      return towers(start)
    case 'iit-roorkee':
      return standing(domedHall(), start + 27, -11.2)
    case 'prodios-labs':
      return hillTown(start)
    case 'taxida':
      return taxiYard(start)
    default:
      return undefined
  }
}

function standing(pieces: readonly Piece[], distance: number, side: number) {
  const group = new THREE.Group()
  group.add(
    inkMesh(assemble(pieces), { id: 800, detail: 'wall', detailScale: 0.7 }),
  )
  placed(group, distance, side, -0.4)
  return group
}

function college(): Piece[] {
  const hall = (x: number, width: number, floors: number, wall: number) => [
    {
      geometry: block([width, floors * 2.1, 5], [x, floors * 1.05, 0]),
      color: wall,
    },
    {
      geometry: block([width + 0.6, 0.35, 5.6], [x, floors * 2.1 + 0.1, 0]),
      color: 0x35b3a4,
    },
    ...Array.from({ length: floors * Math.floor(width / 1.5) }, (_, i) => {
      const columns = Math.floor(width / 1.5)
      return {
        geometry: block(
          [0.8, 1.05, 0.12],
          [
            x - width / 2 + 0.95 + (i % columns) * ((width - 0.9) / columns),
            1.15 + Math.floor(i / columns) * 2.1,
            2.54,
          ],
        ),
        color: i % 5 === 1 ? 0xffd94d : NIGHT,
      }
    }),
  ]
  return [
    ...hall(-7.4, 8.6, 3, 0xffc4a8),
    ...hall(4.6, 11, 4, CREAM),
    { geometry: block([2.6, 11.4, 3.2], [-1.9, 5.7, 1]), color: 0xe98a5a },
    {
      geometry: new THREE.CylinderGeometry(0.85, 0.85, 0.16, 24)
        .rotateX(Math.PI / 2)
        .translate(-1.9, 9.6, 2.64),
      color: 0xfffaf0,
    },
    { geometry: block([0.1, 0.62, 0.08], [-1.9, 9.86, 2.76]), color: NIGHT },
    { geometry: block([0.46, 0.1, 0.08], [-1.7, 9.6, 2.76]), color: NIGHT },
    {
      geometry: new THREE.ConeGeometry(2.3, 2.4, 4)
        .rotateY(Math.PI / 4)
        .translate(-1.9, 12.6, 1),
      color: 0x35b3a4,
    },
  ]
}

function domedHall(): Piece[] {
  const columns = Array.from({ length: 8 }, (_, i) => ({
    geometry: new THREE.CylinderGeometry(0.26, 0.3, 4.2, 12).translate(
      -4.2 + i * 1.2,
      2.7,
      3.4,
    ),
    color: 0xfffaf0,
  }))
  const windows = Array.from({ length: 12 }, (_, i) => ({
    geometry: block(
      [0.9, 2, 0.12],
      [(i < 6 ? -14.6 : 6.1) + (i % 6) * 1.7, 2.6, 2.56],
    ),
    color: NIGHT,
  }))
  return [
    { geometry: block([31, 5, 5], [0, 2.5, 0]), color: 0xfff3d6 },
    { geometry: block([31.6, 0.4, 5.6], [0, 5.1, 0]), color: 0xffbfa3 },
    ...windows,
    { geometry: block([10.4, 0.6, 7], [0, 0.4, 0.6]), color: 0xe3cfe8 },
    ...columns,
    { geometry: block([10, 0.7, 7], [0, 5.1, 0.6]), color: 0xffbfa3 },
    {
      geometry: gable(10, 1.6, 7, [0, 5.4, 0.6]),
      color: 0xffa08a,
    },
    {
      geometry: new THREE.CylinderGeometry(2.7, 2.9, 2.6, 28).translate(
        0,
        7.2,
        -0.8,
      ),
      color: CREAM,
    },
    {
      geometry: new THREE.SphereGeometry(
        2.75,
        28,
        14,
        0,
        6.3,
        0,
        1.6,
      ).translate(0, 8.4, -0.8),
      color: 0xffa08a,
    },
    {
      geometry: new THREE.ConeGeometry(0.3, 1.8, 10).translate(0, 11.7, -0.8),
      color: 0xffd94d,
    },
  ]
}

function towers(start: number) {
  const rnd = seeded(2, 9)
  const group = new THREE.Group()
  const paints = [0x8fc8f4, 0xffa3bd, 0xb9a4f0, 0xfff3d6, 0x5fb8c4]
  for (let i = 0; i < 9; i++) {
    const width = 4 + rnd() * 2
    const height = 13 + rnd() * 14
    const floors = Math.floor(height / 1.6)
    const pieces: Piece[] = [
      {
        geometry: block([width, height + 6, 4], [0, height / 2 - 3, 0]),
        color: paints[i % paints.length],
      },
      {
        geometry: block([1.4, 1.2, 1.4], [width * 0.2, height + 0.6, 0]),
        color: CREAM,
      },
    ]
    for (let f = 1; f < floors; f++)
      pieces.push({
        geometry: block([width - 0.9, 0.7, 0.1], [0, f * 1.6 + 0.4, 2.04]),
        color: (f + i) % 4 === 0 ? 0xffd94d : NIGHT,
      })
    const spot = spotAt(start + 3 + i * 5.2, -21 - (i % 2) * 8 - rnd() * 3)
    const { x, z } = spot.position
    const tower = inkMesh(assemble(pieces), { id: 820 + i * 5 })
    tower.position.set(x, groundAt(x, z), z)
    tower.rotation.y = spot.yaw * 0.4
    group.add(tower)
  }
  return group
}

function hillTown(start: number) {
  const rnd = seeded(5, 4)
  const group = new THREE.Group()
  for (let i = 0; i < 34; i++) {
    const row = i % 4
    const spot = spotAt(
      start + 17 + (i >> 2) * 6.6 + rnd() * 1.6 + row * 1.3,
      -11.5 - row * 7,
    )
    const width = 3.4 + rnd() * 1.6
    const height = 2.6 + rnd() * 2
    const pieces: Piece[] = [
      {
        geometry: block([width, height + 3, 3.4], [0, height / 2 - 1.5, 0]),
        color: WALLS[(i * 3 + row) % WALLS.length],
      },
      {
        geometry: gable(width + 0.7, 1.4, 4.2, [0, height, 0]),
        color: ROOFS[(i + row) % ROOFS.length],
      },
      {
        geometry: block([0.8, 1.5, 0.1], [-width * 0.24, 0.8, 1.72]),
        color: [0xe8574a, 0x5f7fd9, 0x35b3a4][i % 3],
      },
      {
        geometry: block([0.7, 0.8, 0.1], [width * 0.24, height - 0.9, 1.72]),
        color: rnd() < 0.6 ? 0xffd94d : NIGHT,
      },
    ]
    const { x, z } = spot.position
    const house = inkMesh(assemble(pieces), {
      id: 860 + (i % 12) * 5,
      detail: 'wall',
      detailScale: 0.7,
    })
    house.position.set(x, groundAt(x, z), z)
    house.rotation.y = spot.yaw + (rnd() - 0.5) * 0.24
    group.add(house)
  }
  return group
}

function taxiYard(start: number) {
  const group = new THREE.Group()
  const stripes = Array.from({ length: 12 }, (_, i) => ({
    geometry: block([1.25, 0.16, 4], [-7 + i * 1.25, 4.6, 0], [0.18, 0, 0]),
    color: i % 2 ? CREAM : 0x2fae8f,
  }))
  const poles = [0, 1, 2, 3, 4, 5].flatMap((i) => [
    {
      geometry: block([0.16, i > 3 ? 8 : 4.6, 0.16], [-7.4 + i * 3, 2.3, 1.7]),
      color: 0xd9995c,
    },
    {
      geometry: block([0.16, i > 3 ? 8 : 4.9, 0.16], [-7.4 + i * 3, 2.4, -1.8]),
      color: 0xd9995c,
    },
  ])
  const bars = [1.6, 3.2, 4.8, 6].map((y) => ({
    geometry: block([4.4, 0.13, 0.13], [6.1, y, 1.7]),
    color: 0xc97b52,
  }))
  group.add(standing([...stripes, ...poles, ...bars], start + 13, -9.6))
  const paints = [0x35b3a4, 0xffc21f, 0xffa3bd]
  paints.forEach((color, i) => {
    const cab = new Cab(color, 940 + i * 60)
    placed(cab.object, start + 8.4 + i * 4.4, -9.2, -0.4)
    cab.object.rotation.y += -Math.PI / 2 + 0.5
    group.add(cab.object)
  })
  return group
}
