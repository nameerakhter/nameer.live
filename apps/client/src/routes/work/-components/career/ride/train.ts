import * as THREE from 'three'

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

import { board } from './board'
import { cargo } from './cargo'
import { spotAt } from './line'
import { type Car, CARS, LOCO, WAGON, frontOf, sidingOffset } from './sidings'

const WHEEL = 0.42
const TYRE = 0x2a1d50
const BLUE = 0x2f7fd6
const BRASS = 0xffd94d
const CREAM = 0xfff3d6
const PUFFS = 12
const PAPERS: Record<string, string> = {
  upes: '#ffe39a',
  plutosone: '#ffc4c6',
  'iit-roorkee': '#ffbfa3',
  'prodios-labs': '#b9dcf8',
  taxida: '#b9ead2',
}

export class Train {
  readonly object = new THREE.Group()
  private readonly loco = new THREE.Group()
  private readonly wheels: THREE.Mesh[] = []
  private readonly rods: THREE.Mesh[]
  private readonly smoke: THREE.InstancedMesh
  private readonly cars: { car: Car; body: THREE.Group }[]

  constructor(drawings: Drawings) {
    this.loco.add(inkMesh(engine(), { id: 1200, hatch: 0.6 }))
    for (const [x, radius] of [
      [-5.6, 0.62],
      [-4.15, 0.62],
      [-2.7, 0.62],
      [-1.3, 0.4],
    ])
      this.wheel(this.loco, x, radius)
    this.rods = [-0.98, 0.98].map((z) => {
      const rod = inkMesh(block([3.2, 0.14, 0.1], [0, 0, 0]), {
        color: CREAM,
        id: 1240,
      })
      rod.position.set(-4.15, 0.68, z)
      this.loco.add(rod)
      return rod
    })
    this.smoke = inkInstances(
      new THREE.IcosahedronGeometry(1, 3),
      Array.from({ length: PUFFS }, () => matrix([0, 0, 0], 0.001)),
      { color: 0xffffff, hatch: 0, id: 1260, whole: true, shadeless: true },
    )
    this.smoke.layers.set(1)
    this.cars = CARS.map((car, i) => {
      const body = new THREE.Group()
      const id = 300 + i * 60
      body.add(inkMesh(flatbed(), { id: id + 40, hatch: 0.5 }))
      if (car.siding?.loop) body.add(motor(id + 44))
      const load = cargo(car.wagon.cargo, id, drawings)
      load.position.set(car.siding?.loop ? -0.55 : 0, 1.08, 0)
      if (car.siding?.loop) load.scale.setScalar(0.86)
      const name = board({
        width: 4.6,
        height: 0.74,
        paint: PAPERS[car.section.job.id] ?? '#fff3d6',
        ink: '#231545',
        lines: [{ text: car.wagon.name, size: 0.6, y: 0.41 }],
        id: id + 47,
      })
      name.position.set(0, 0.86, 1.13)
      body.add(load, name)
      for (const x of [-1.9, 1.9]) this.wheel(body, x, WHEEL)
      this.object.add(body)
      return { car, body }
    })
    this.object.add(this.loco, this.smoke)
  }

  place(train: number, time: number, pace: number) {
    this.stand(this.loco, train, LOCO, () => 0)
    for (const { car, body } of this.cars) {
      const { siding } = car
      this.stand(body, frontOf(car, train), WAGON, (distance) =>
        siding ? sidingOffset(siding, distance) : 0,
      )
    }
    for (const wheel of this.wheels) wheel.rotation.z = -train / 0.62
    const turn = -train / 0.62
    for (const rod of this.rods) {
      rod.position.x = -4.15 + Math.cos(turn) * 0.3
      rod.position.y = 0.68 + Math.sin(turn) * 0.3
    }
    this.puff(train, time, 2.5 + pace * 11)
  }

  private stand(
    body: THREE.Group,
    front: number,
    length: number,
    offset: (distance: number) => number,
  ) {
    const a = front - length * 0.22
    const b = front - length * 0.78
    const nose = spotAt(a, offset(a), 0.26).position
    const tail = spotAt(b, offset(b), 0.26).position
    const along = nose.clone().sub(tail)
    body.rotation.order = 'YZX'
    body.rotation.set(
      0,
      -Math.atan2(along.z, along.x),
      Math.atan2(along.y, Math.hypot(along.x, along.z)),
    )
    body.position.copy(nose.add(tail).multiplyScalar(0.5))
    if (length === LOCO) body.position.copy(spotAt(front, 0, 0.26).position)
  }

  private wheel(parent: THREE.Group, x: number, radius: number) {
    const wheel = inkMesh(axle(radius), { id: 1220, hatch: 0.3 })
    wheel.position.set(x, radius, 0)
    parent.add(wheel)
    this.wheels.push(wheel)
  }

  private puff(train: number, time: number, drift: number) {
    const place = new THREE.Object3D()
    for (let i = 0; i < PUFFS; i++) {
      const age = (((time * 0.22 + i / PUFFS) % 1) + 1) % 1
      const { position } = spotAt(train - 1.0 - age * drift)
      const size = 0.26 + age ** 0.8 * 1.9
      place.position.set(
        position.x,
        position.y + 4.1 + age ** 0.75 * 6.5,
        position.z - age * 5 + Math.sin(i * 2.4) * age,
      )
      place.scale.setScalar(size * (1 - age ** 5))
      place.updateMatrix()
      this.smoke.setMatrixAt(i, place.matrix)
    }
    this.smoke.instanceMatrix.needsUpdate = true
  }
}

function engine(): THREE.BufferGeometry {
  const barrel = (
    radius: number,
    length: number,
    x: number,
    y: number,
    color: number,
  ): Piece => ({
    geometry: new THREE.CylinderGeometry(radius, radius, length, 28)
      .rotateZ(Math.PI / 2)
      .translate(x, y, 0),
    color,
  })
  const pipe = (
    top: number,
    bottom: number,
    height: number,
    x: number,
    y: number,
    color: number,
  ): Piece => ({
    geometry: new THREE.CylinderGeometry(top, bottom, height, 20).translate(
      x,
      y,
      0,
    ),
    color,
  })
  const windows = [-1, 1].map((side) => ({
    geometry: block([0.9, 0.8, 0.06], [-5.85, 2.75, side * 1.08]),
    color: 0x3b3a7c,
  }))
  const buffers = [-0.62, 0.62].map((z) => {
    const { geometry, color } = barrel(0.17, 0.3, 0.98, 0.95, BRASS)
    return { geometry: geometry.translate(0, 0, z), color }
  })
  return assemble([
    { geometry: block([6.5, 0.3, 1.9], [-3.7, 1.12, 0]), color: 0xe98a3a },
    barrel(0.84, 4.1, -2.75, 2.06, BLUE),
    barrel(0.88, 0.8, -0.95, 2.06, TYRE),
    barrel(0.6, 0.1, -0.52, 2.06, BLUE),
    ...[-1.7, -2.9, -4.1].map((x) => barrel(0.88, 0.12, x, 2.06, BRASS)),
    { geometry: block([2.5, 1.1, 2.05], [-3.1, 1.75, 0]), color: BLUE },
    { geometry: block([2.1, 0.7, 2.12], [-3.1, 1.75, 0]), color: 0x57a5ee },
    pipe(0.36, 0.26, 1.05, -1.0, 3.3, TYRE),
    pipe(0.44, 0.4, 0.2, -1.0, 3.85, BRASS),
    pipe(0.3, 0.38, 0.5, -2.35, 3.05, BRASS),
    {
      geometry: new THREE.SphereGeometry(0.3, 16, 10).translate(-2.35, 3.3, 0),
      color: BRASS,
    },
    { geometry: block([1.9, 2.2, 2.1], [-5.85, 2.3, 0]), color: BLUE },
    ...windows,
    {
      geometry: new THREE.CylinderGeometry(
        1.7,
        1.7,
        2.4,
        26,
        1,
        false,
        -0.72,
        1.44,
      )
        .rotateZ(Math.PI / 2)
        .rotateX(-Math.PI / 2)
        .translate(-5.85, 2.12, 0),
      color: CREAM,
    },
    { geometry: block([0.24, 0.5, 2.2], [0.72, 0.9, 0]), color: 0xffa51f },
    { geometry: block([1.4, 0.16, 2], [0.1, 1.14, 0]), color: 0xc97b52 },
    ...buffers,
    barrel(0.27, 0.34, -0.42, 2.95, BRASS),
    barrel(0.2, 0.06, -0.23, 2.95, 0xfffbe0),
  ])
}

function flatbed() {
  const length = WAGON - 0.55
  const sides = [-1, 1].map((side) => ({
    geometry: block([length, 0.8, 0.12], [0, 0.86, side * 1.05]),
    color: 0xb2654a,
  }))
  return assemble([
    { geometry: block([length, 0.22, 2.1], [0, 0.98, 0]), color: 0xc97b52 },
    ...sides,
    {
      geometry: block([0.12, 0.8, 2.1], [length / 2, 0.86, 0]),
      color: 0xb2654a,
    },
    {
      geometry: block([0.12, 0.8, 2.1], [-length / 2, 0.86, 0]),
      color: 0xb2654a,
    },
    { geometry: block([WAGON + 0.1, 0.14, 0.2], [0, 0.6, 0]), color: TYRE },
    ...[-1.9, 1.9].map((x) => ({
      geometry: block([1.3, 0.24, 1.9], [x, 0.56, 0]),
      color: 0x5b4a8c,
    })),
  ])
}

function motor(id: number) {
  return inkMesh(
    assemble([
      { geometry: block([1.0, 1.7, 1.9], [2.3, 1.95, 0]), color: CREAM },
      { geometry: block([1.04, 0.6, 1.94], [2.3, 2.15, 0]), color: 0x3b3a7c },
      { geometry: block([1.4, 0.16, 2.2], [2.3, 2.86, 0]), color: 0x35b3a4 },
      {
        geometry: new THREE.CylinderGeometry(0.18, 0.18, 0.1, 14)
          .rotateZ(Math.PI / 2)
          .translate(2.84, 1.45, 0),
        color: 0xfffbe0,
      },
    ]),
    { id, hatch: 0.5 },
  )
}

function axle(radius: number) {
  const disc = (r: number, depth: number, z: number, color: number): Piece => ({
    geometry: new THREE.CylinderGeometry(r, r, depth, 22)
      .rotateX(Math.PI / 2)
      .translate(0, 0, z),
    color,
  })
  return assemble(
    [-1, 1].flatMap((side) => [
      disc(radius, 0.18, side * 0.7, TYRE),
      disc(radius * 0.72, 0.06, side * 0.8, 0xe98a3a),
      {
        geometry: block([radius * 1.4, 0.1, 0.05], [0, 0, side * 0.84]),
        color: TYRE,
      },
      {
        geometry: block([0.1, radius * 1.4, 0.05], [0, 0, side * 0.84]),
        color: TYRE,
      },
    ]),
  )
}
