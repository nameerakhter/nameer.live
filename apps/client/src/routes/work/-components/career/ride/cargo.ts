import * as THREE from 'three'

import { Cab } from '../../../../-components/story/cab'
import type { Drawings } from '../../../../-components/story/figures'
import {
  inkInstances,
  inkMesh,
} from '../../../../-components/story/ink-material'
import {
  type Piece,
  assemble,
  block,
  matrix,
} from '../../../../-components/story/kit'
import { random } from '../../../../-components/story/math'
import type { Cargo } from '../career-data'

import { board } from './board'
import {
  books,
  doors,
  files,
  roundTree,
  safe,
  sundial,
  tents,
} from './cargo-shapes'

const YELLOW = 0xffd94d
const VIOLET = 0x7d62c9
const ORANGE = 0xf5923e

export function cargo(kind: Cargo, id: number, drawings: Drawings) {
  const group = new THREE.Group()
  const add = (pieces: readonly Piece[]) =>
    group.add(inkMesh(assemble(pieces), { id, hatch: 0.6 }))
  switch (kind) {
    case 'books':
      add(books())
      break
    case 'safe':
      add(safe())
      break
    case 'bearing':
      group.add(bearing(id))
      break
    case 'head':
      group.add(head(drawings, id), book(id))
      break
    case 'doors':
      add(doors())
      break
    case 'files':
      add(files())
      break
    case 'coins':
      group.add(kiwis(id), rupee(id))
      break
    case 'sundial':
      add(sundial())
      break
    case 'tree':
      add(roundTree())
      group.add(birds(drawings, id))
      break
    case 'tents':
      add(tents())
      break
    case 'taxi':
      group.add(taxi(id))
      break
  }
  return group
}

function bearing(id: number) {
  const y = 1.72
  const ring = (radius: number, tube: number, color: number): Piece => ({
    geometry: new THREE.TorusGeometry(radius, tube, 10, 40)
      .scale(1, 1, 1.7)
      .translate(0, y, 0),
    color,
  })
  const balls = Array.from({ length: 9 }, (_, i): Piece => {
    const angle = (i / 9) * Math.PI * 2 + 0.2
    return {
      geometry: new THREE.SphereGeometry(0.25, 16, 12).translate(
        Math.cos(angle) * 1.1,
        y + Math.sin(angle) * 1.1,
        0,
      ),
      color: i === 6 ? 0xe8372c : 0xdfeafc,
    }
  })
  return inkMesh(
    assemble([
      ring(1.5, 0.18, YELLOW),
      ring(0.72, 0.16, ORANGE),
      ...balls,
      { geometry: block([1.1, 0.5, 1.2], [-1.35, 0.25, 0]), color: VIOLET },
      { geometry: block([1.1, 0.5, 1.2], [1.35, 0.25, 0]), color: VIOLET },
    ]),
    { id, hatch: 0.5 },
  )
}

function head(drawings: Drawings, id: number) {
  const face = drawn(drawings, 'giantHead', 0.6, id)
  face.position.set(0, 1.5, -0.35)
  face.rotation.x = 0.16
  return face
}

function book(id: number) {
  const pages = (side: number): Piece[] => [
    {
      geometry: block(
        [1.3, 0.1, 0.95],
        [side * 0.64, 0.5, 0.86],
        [0.7, 0, side * 0.14],
      ),
      color: 0xe8372c,
    },
    {
      geometry: block(
        [1.2, 0.12, 0.85],
        [side * 0.62, 0.57, 0.84],
        [0.7, 0, side * 0.14],
      ),
      color: 0xfffaf0,
    },
  ]
  return inkMesh(assemble([...pages(-1), ...pages(1)]), { id: id + 9 })
}

function kiwis(id: number) {
  const rnd = random(5)
  const fruit = Array.from({ length: 34 }, (_, i) =>
    matrix(
      [-1.35 + (rnd() - 0.5) * 1.9, 1.1 + (i % 3) * 0.2, (rnd() - 0.5) * 1.3],
      [0.3, 0.24, 0.24],
      [0, rnd() * 6, rnd()],
    ),
  )
  const crate = [0.25, 0.65, 1.05].map((y) => ({
    geometry: block([2.4, 0.3, 1.8], [-1.35, y, 0]),
    color: 0xd9995c,
  }))
  const group = new THREE.Group()
  group.add(
    inkMesh(assemble(crate), { id: id + 4 }),
    inkInstances(
      new THREE.IcosahedronGeometry(1, 2),
      fruit,
      { id: id + 5 },
      [0x8a6b3a, 0x9f7d42, 0x9fd05c],
    ),
  )
  return group
}

function rupee(id: number) {
  const group = new THREE.Group()
  const coin = inkMesh(
    new THREE.CylinderGeometry(1.42, 1.42, 0.34, 40).rotateX(Math.PI / 2),
    { color: 0xffc21f, id: id + 6, hatch: 0.4 },
  )
  const rim = inkMesh(new THREE.TorusGeometry(1.24, 0.09, 8, 40), {
    color: 0xffe07a,
    id: id + 7,
    hatch: 0,
  })
  rim.position.z = 0.17
  const sign = board({
    width: 1.5,
    height: 1.5,
    paint: '#ffc21f',
    ink: '#231545',
    lines: [{ text: '₹', size: 1.5, y: 0.8 }],
    id: id + 6,
  })
  sign.position.z = 0.18
  group.add(coin, rim, sign)
  group.position.set(1.35, 1.48, 0.1)
  group.rotation.y = -0.16
  return group
}

function birds(drawings: Drawings, id: number) {
  const group = new THREE.Group()
  const perches = [
    [-1.1, 3.1, 0.5],
    [0.1, 3.75, 0.2],
    [1.2, 3.1, 0.4],
    [1.0, 0.72, 0.5],
    [-0.8, 0.72, 0.6],
  ]
  perches.forEach(([x, y, z], i) => {
    const bird = drawn(drawings, 'birdsit', 1.5, id + 11 + i)
    bird.position.set(x, y, z)
    bird.rotation.y = i % 2 ? 0.4 : Math.PI - 0.4
    group.add(bird)
  })
  return group
}

function taxi(id: number) {
  const cab = new Cab(0xffc21f, id)
  cab.object.scale.setScalar(1.02)
  return cab.object
}

function drawn(drawings: Drawings, name: string, scale: number, id: number) {
  const drawing = drawings.get(name)
  const mesh = drawing
    ? inkMesh(drawing.geometry, { id, hatch: 0.5 })
    : new THREE.Object3D()
  mesh.scale.setScalar(scale)
  return mesh
}
