import * as THREE from 'three'

import { inkMesh } from '../../../../-components/story/ink-material'
import { type Piece, assemble, block } from '../../../../-components/story/kit'
import type { Show } from '../shows'

import { crownPaint, frontPaint, plaquePaint } from './front'
import { CRANK, EYE, EYE_HEIGHT, WALL } from './measures'
import { Room } from './room'

const WOOD = 0xb2476b
const BRASS = 0xffc933
const DARK = 0x4a2a6b
const CREAM = 0xfff3d6
const DEPTH = 3
const HALF = WALL.width / 2
const LID_EDGE = -0.34

export class Bioscope {
  readonly object = new THREE.Group()
  readonly room: Room
  private readonly crank = crankWheel()
  private readonly upper = lid(1)
  private readonly lower = lid(-1)
  private readonly plaque = plaque()

  constructor(roll: THREE.Texture) {
    this.room = new Room(roll)
    const { object, crank } = this
    crank.position.set(CRANK.x, CRANK.y, CRANK.z)
    object.add(
      wall(),
      shell(),
      crown(),
      horn(),
      cart(),
      this.plaque.mesh,
      this.upper,
      this.lower,
      this.room.object,
      crank,
    )
    object.position.y = EYE_HEIGHT
  }

  turn(angle: number) {
    this.crank.rotation.z = angle
  }

  blink(open: number) {
    this.upper.scale.y = Math.max(0.04, 1 - open)
    this.lower.scale.y = Math.max(0.04, 1 - open)
  }

  label({ title, paper }: Show) {
    const { canvas, texture } = this.plaque
    plaquePaint(canvas.getContext('2d')!, title, paper)
    texture.needsUpdate = true
  }
}

function wall() {
  const shape = new THREE.Shape()
  shape.moveTo(-HALF, WALL.bottom)
  shape.lineTo(HALF, WALL.bottom)
  shape.lineTo(HALF, WALL.top)
  shape.lineTo(-HALF, WALL.top)
  shape.closePath()
  shape.holes.push(ellipse(EYE.rx, EYE.ry))
  const geometry = new THREE.ShapeGeometry(shape, 48)
  const position = geometry.getAttribute('position')
  const uv = geometry.getAttribute('uv')
  for (let i = 0; i < position.count; i++)
    uv.setXY(
      i,
      (position.getX(i) + HALF) / WALL.width,
      (position.getY(i) - WALL.bottom) / (WALL.top - WALL.bottom),
    )
  const rim = new THREE.Shape()
  rim.absellipse(0, 0, EYE.rx + 0.07, EYE.ry + 0.07, 0, Math.PI * 2, false, 0)
  rim.holes.push(ellipse(EYE.rx - 0.03, EYE.ry - 0.03))
  const ring = new THREE.ExtrudeGeometry(rim, {
    depth: 0.3,
    bevelEnabled: false,
    curveSegments: 64,
  })
  ring.translate(0, 0, -0.16)
  const group = new THREE.Group()
  group.add(
    inkMesh(geometry, { map: frontPaint(), hatch: 0, id: 200 }),
    inkMesh(ring, { color: BRASS, id: 230, hatch: 0.5 }),
  )
  return group
}

function ellipse(rx: number, ry: number) {
  const path = new THREE.Path()
  path.absellipse(0, 0, rx, ry, 0, Math.PI * 2, true, 0)
  return path
}

function shell() {
  const height = WALL.top - WALL.bottom
  const middle = (WALL.top + WALL.bottom) / 2
  const post = (x: number) =>
    block([0.2, height + 0.2, 0.22], [x, middle, -0.02])
  return inkMesh(
    assemble([
      {
        geometry: block([0.1, height, DEPTH], [HALF, middle, -DEPTH / 2]),
        color: 0x17898a,
      },
      {
        geometry: block([0.1, height, DEPTH], [-HALF, middle, -DEPTH / 2]),
        color: 0x17898a,
      },
      {
        geometry: block([5.3, 0.16, DEPTH + 0.5], [0, WALL.top + 0.06, -1.4]),
        color: WOOD,
      },
      {
        geometry: block(
          [5.3, 0.2, DEPTH + 0.6],
          [0, WALL.bottom - 0.08, -1.35],
        ),
        color: WOOD,
      },
      { geometry: post(HALF + 0.06), color: WOOD },
      { geometry: post(-HALF - 0.06), color: WOOD },
    ]),
    { id: 250, detail: 'wall', detailScale: 0.5 },
  )
}

function crown() {
  const shape = new THREE.Shape()
  const top = 0.92
  shape.moveTo(-1.75, 0)
  shape.lineTo(1.75, 0)
  shape.lineTo(1.75, 0.42)
  shape.quadraticCurveTo(1.45, 0.45, 1.36, top - 0.12)
  shape.quadraticCurveTo(0.9, top - 0.12, 0.55, top)
  shape.quadraticCurveTo(0, top + 0.34, -0.55, top)
  shape.quadraticCurveTo(-0.9, top - 0.12, -1.36, top - 0.12)
  shape.quadraticCurveTo(-1.45, 0.45, -1.75, 0.42)
  shape.closePath()
  const board = new THREE.ExtrudeGeometry(shape, {
    depth: 0.16,
    bevelEnabled: false,
    curveSegments: 16,
  })
  const face = new THREE.ShapeGeometry(shape, 16)
  const position = face.getAttribute('position')
  const uv = face.getAttribute('uv')
  for (let i = 0; i < position.count; i++)
    uv.setXY(i, position.getX(i) / 3.5 + 0.5, position.getY(i) / 1.225)
  const front = inkMesh(face, { map: crownPaint(), flat: true, id: 300 })
  front.position.z = 0.17
  const group = new THREE.Group()
  group.add(inkMesh(board, { color: BRASS, id: 310 }), front)
  group.position.set(0, WALL.top + 0.14, -0.05)
  return group
}

function horn() {
  const profile = [
    [0.05, 0],
    [0.07, 0.5],
    [0.13, 0.85],
    [0.28, 1.12],
    [0.55, 1.3],
    [0.66, 1.34],
  ].map(([x, y]) => new THREE.Vector2(x, y))
  const mouth = (radius: number, y: number, color: number) => ({
    geometry: new THREE.CircleGeometry(radius, 30)
      .rotateX(-Math.PI / 2)
      .translate(0, y, 0),
    color,
  })
  const bell = inkMesh(
    assemble([
      { geometry: new THREE.LatheGeometry(profile, 30), color: 0xff8a3c },
      mouth(0.6, 1.32, 0xffc933),
      mouth(0.3, 1.33, DARK),
    ]),
    { id: 330, side: THREE.DoubleSide, hatch: 0 },
  )
  bell.position.set(-1.95, WALL.top + 0.12, -0.3)
  bell.rotation.set(0.95, 0, 0.3)
  return bell
}

function wheel(radius: number, tube: number, spokes: number): Piece[] {
  return [
    {
      geometry: new THREE.TorusGeometry(radius, tube, 10, 44),
      color: WOOD,
    },
    {
      geometry: new THREE.TorusGeometry(radius - tube * 1.6, 0.03, 6, 44),
      color: BRASS,
    },
    ...Array.from({ length: spokes }, (_, i) => ({
      geometry: block(
        [0.09, radius * 2 - tube, 0.07],
        [0, 0, 0],
        [0, 0, (i * Math.PI) / spokes],
      ),
      color: BRASS,
    })),
    {
      geometry: new THREE.CylinderGeometry(0.16, 0.16, 0.2, 18).rotateX(
        Math.PI / 2,
      ),
      color: WOOD,
    },
  ]
}

function cart() {
  const group = new THREE.Group()
  for (const x of [-1.88, 1.88]) {
    const front = inkMesh(assemble(wheel(0.6, 0.09, 6)), {
      id: 350,
      hatch: 0.4,
    })
    front.position.set(x, 0.7 - EYE_HEIGHT, 0.32)
    group.add(front)
  }
  const y = 0.7 - EYE_HEIGHT
  group.add(
    inkMesh(
      assemble([
        { geometry: block([4.6, 0.12, 0.12], [0, y, 0.18]), color: DARK },
        {
          geometry: block([0.14, 1.1, 0.14], [-0.4, y - 0.2, -1]),
          color: DARK,
        },
        { geometry: block([0.14, 1.1, 0.14], [0.4, y - 0.2, -1]), color: DARK },
        {
          geometry: block(
            [2.1, 0.12, 0.12],
            [-3.2, WALL.bottom - 0.16, 0.05],
            [0, 0, 0.12],
          ),
          color: WOOD,
        },
      ]),
      { id: 420 },
    ),
  )
  return group
}

function plaque() {
  const canvas = document.createElement('canvas')
  canvas.width = 1280
  canvas.height = 208
  const texture = new THREE.CanvasTexture(canvas)
  texture.anisotropy = 8
  const mesh = inkMesh(new THREE.PlaneGeometry(2.9, 0.47), {
    map: texture,
    flat: true,
    id: 460,
  })
  mesh.position.set(0, -1.5, 0.12)
  return { canvas, texture, mesh }
}

function crankWheel() {
  const group = new THREE.Group()
  const { radius } = CRANK
  const arm = inkMesh(
    assemble([
      ...wheel(radius + 0.12, 0.05, 3),
      {
        geometry: new THREE.CylinderGeometry(0.05, 0.05, 0.34, 14)
          .rotateX(Math.PI / 2)
          .translate(0, -radius, 0.18),
        color: CREAM,
      },
    ]),
    { id: 480, hatch: 0 },
  )
  group.add(arm)
  const axle = inkMesh(
    new THREE.CylinderGeometry(0.07, 0.07, 1, 14).rotateZ(Math.PI / 2),
    { color: DARK, id: 500 },
  )
  axle.position.set(-0.42, 0, -0.16)
  group.add(axle)
  return group
}

function lid(side: 1 | -1) {
  const reach = EYE.rx + 0.12
  const anchor = side * (EYE.ry + 0.12)
  const edge = (lower: number) => {
    const y = LID_EDGE - lower - anchor
    const shape = new THREE.Shape()
    shape.moveTo(-reach, 0)
    shape.lineTo(-reach, y)
    shape.quadraticCurveTo(0, y - 0.34, reach, y)
    shape.lineTo(reach, 0)
    shape.closePath()
    return new THREE.ShapeGeometry(shape, 24)
  }
  const layers =
    side > 0
      ? [
          { color: 0xf0628a, lower: 0 },
          { color: 0xffc933, lower: 0.12 },
          { color: DARK, lower: 0.18 },
        ]
      : [{ color: 0xff8a3c, lower: 0 }]
  const group = new THREE.Group()
  layers.forEach(({ color, lower }, i) => {
    const layer = inkMesh(edge(lower), {
      color,
      id: 520 + side * 40 + i * 9,
      hatch: 0.4,
      side: THREE.DoubleSide,
    })
    layer.position.z = -i * 0.015
    group.add(layer)
  })
  group.position.set(0, anchor, side > 0 ? -0.18 : -0.26)
  return group
}
