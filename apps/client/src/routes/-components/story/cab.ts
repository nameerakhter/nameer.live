import * as THREE from 'three'

import { cue } from '../sound/cues'

import { inkMesh } from './ink-material'
import { type Piece, assemble, block } from './kit'

const LAMP_OFF = 0xd9d2ea
const LAMP_ON = 0xfff4a8
const GLASS = 0x3b3a7c
const CHROME = 0xe9e4f5
const TYRE = 0x2a1d50
const WHEELS = [-1.28, 1.3]

export class Cab {
  readonly object = new THREE.Group()
  private readonly lamps: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>
  private readonly beam: THREE.Mesh
  private readonly wheels: THREE.Mesh[]
  private lit = false

  constructor(paint: number, id: number) {
    this.object.add(inkMesh(bodywork(paint), { id, hatch: 0.6 }))
    this.wheels = WHEELS.map((x, i) => {
      const wheel = inkMesh(wheelPair(), { id: id + 40 + i * 4, hatch: 0.3 })
      wheel.position.set(x, 0.38, 0)
      return wheel
    })
    this.lamps = inkMesh(
      assemble(
        [-0.62, 0.62].map((z) => ({
          geometry: new THREE.CylinderGeometry(0.17, 0.17, 0.1, 18)
            .rotateZ(Math.PI / 2)
            .translate(2.16, 0.84, z),
          color: 0xffffff,
        })),
      ),
      { flat: true, fog: 0, id: id + 52, color: LAMP_OFF },
    )
    this.beam = inkMesh(lightFan(), {
      color: 0xffe07a,
      flat: true,
      fog: 0,
      id: id + 56,
    })
    this.beam.position.y = 0.05
    this.object.add(...this.wheels, this.lamps, this.beam)
    this.light(false)
  }

  light(on: boolean) {
    if (on && !this.lit) cue('horn')
    this.lit = on
    this.lamps.material.uniforms.uColor.value.setHex(on ? LAMP_ON : LAMP_OFF)
    this.beam.visible = on
  }

  roll(distance: number) {
    for (const wheel of this.wheels) wheel.rotation.z = -distance / 0.38
  }
}

function lightFan() {
  const fan = new THREE.Shape()
  fan.moveTo(2.3, -0.7)
  fan.lineTo(6.2, -1.7)
  fan.quadraticCurveTo(7.5, 0, 6.2, 1.7)
  fan.lineTo(2.3, 0.7)
  fan.closePath()
  return new THREE.ShapeGeometry(fan, 16).rotateX(-Math.PI / 2)
}

function bodywork(paint: number) {
  const hull = new THREE.Shape()
  hull.moveTo(-2.05, 0.42)
  hull.lineTo(2.0, 0.42)
  hull.quadraticCurveTo(2.16, 0.7, 2.02, 0.98)
  hull.quadraticCurveTo(1.6, 1.2, 0.72, 1.2)
  hull.lineTo(-1.2, 1.2)
  hull.quadraticCurveTo(-1.95, 1.16, -2.14, 0.82)
  hull.closePath()
  const cabin = new THREE.Shape()
  cabin.moveTo(-1.36, 1.14)
  cabin.quadraticCurveTo(-1.2, 1.86, -0.5, 1.92)
  cabin.quadraticCurveTo(0.2, 1.98, 0.44, 1.84)
  cabin.lineTo(0.92, 1.14)
  cabin.closePath()
  const rear = new THREE.Shape()
  rear.moveTo(-1.12, 1.26)
  rear.quadraticCurveTo(-1.0, 1.72, -0.56, 1.76)
  rear.lineTo(-0.34, 1.78)
  rear.lineTo(-0.34, 1.26)
  rear.closePath()
  const front = new THREE.Shape()
  front.moveTo(-0.22, 1.26)
  front.lineTo(-0.22, 1.78)
  front.quadraticCurveTo(0.2, 1.8, 0.36, 1.7)
  front.lineTo(0.68, 1.26)
  front.closePath()
  const pieces: Piece[] = [
    { geometry: slab(hull, 1.56, 0.1), color: paint },
    { geometry: slab(cabin, 1.3, 0.08), color: 0xfff3d6 },
    { geometry: slab(rear, 1.52, 0), color: GLASS },
    { geometry: slab(front, 1.52, 0), color: GLASS },
    {
      geometry: block([0.05, 0.64, 1.14], [0.75, 1.5, 0], [0, 0, 0.6]),
      color: GLASS,
    },
    { geometry: block([0.14, 0.16, 1.86], [2.16, 0.5, 0]), color: CHROME },
    { geometry: block([0.14, 0.16, 1.86], [-2.2, 0.52, 0]), color: CHROME },
    { geometry: block([0.08, 0.3, 0.74], [2.12, 0.82, 0]), color: TYRE },
    { geometry: block([0.12, 0.05, 0.78], [2.13, 0.82, 0]), color: CHROME },
    { geometry: block([3.3, 0.05, 1.8], [-0.15, 1.04, 0]), color: CHROME },
    { geometry: block([0.26, 0.24, 0.76], [-0.1, 2.08, 0]), color: 0xffd94d },
    ...WHEELS.flatMap((x) =>
      [-0.74, 0.74].map((z) => ({
        geometry: new THREE.SphereGeometry(1, 22, 14)
          .scale(0.66, 0.56, 0.24)
          .translate(x, 0.58, z),
        color: paint,
      })),
    ),
  ]
  return assemble(pieces)
}

function slab(shape: THREE.Shape, width: number, bevel: number) {
  return new THREE.ExtrudeGeometry(shape, {
    depth: width,
    bevelEnabled: bevel > 0,
    bevelSize: bevel * 0.7,
    bevelThickness: bevel,
    bevelSegments: 3,
    curveSegments: 14,
  }).translate(0, 0, -width / 2)
}

function wheelPair() {
  const disc = (radius: number, depth: number, z: number) =>
    new THREE.CylinderGeometry(radius, radius, depth, 22)
      .rotateX(Math.PI / 2)
      .translate(0, 0, z)
  return assemble(
    [-1, 1].flatMap((side) => [
      { geometry: disc(0.38, 0.22, side * 0.88), color: TYRE },
      { geometry: disc(0.2, 0.05, side * 1.01), color: 0xfff3d6 },
      {
        geometry: block([0.3, 0.06, 0.03], [0, 0, side * 1.05]),
        color: 0x8f7fd6,
      },
    ]),
  )
}
