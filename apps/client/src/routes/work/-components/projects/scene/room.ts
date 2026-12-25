import * as THREE from 'three'

import { inkMesh } from '../../../../-components/story/ink-material'
import { block } from '../../../../-components/story/kit'

import { liningPaint } from './front'
import { ROLL } from './measures'

const WIDTH = 4.5
const HEIGHT = 3.5
const DEPTH = 2.75
const BACK = ROLL.z - 0.24

type Side = { mesh: THREE.Mesh; tone: readonly [number, number, number] }

export class Room {
  readonly object = new THREE.Group()
  private readonly sides: Side[]
  private readonly picture: THREE.Mesh
  private readonly sheet: THREE.Mesh
  private readonly rails: THREE.Mesh[]
  private readonly spindles: THREE.Group[]
  private readonly paper = new THREE.Color()

  constructor(roll: THREE.Texture) {
    const lining = liningPaint()
    lining.wrapS = lining.wrapT = THREE.RepeatWrapping
    const side = (
      width: number,
      height: number,
      tone: Side['tone'],
      id: number,
    ): Side => {
      const geometry = new THREE.PlaneGeometry(width, height)
      const uv = geometry.getAttribute('uv')
      for (let i = 0; i < uv.count; i++)
        uv.setXY(i, (uv.getX(i) * width) / 0.9, (uv.getY(i) * height) / 0.9)
      const mesh = inkMesh(geometry, { map: lining, flat: true, id, fog: 0 })
      this.object.add(mesh)
      return { mesh, tone }
    }
    const middle = BACK + DEPTH / 2
    const back = side(WIDTH, HEIGHT, [1, 1, 1], 600)
    back.mesh.position.z = BACK
    const left = side(DEPTH, HEIGHT, [0.8, 0.76, 0.93], 612)
    left.mesh.position.set(-WIDTH / 2, 0, middle)
    left.mesh.rotation.y = Math.PI / 2
    const right = side(DEPTH, HEIGHT, [0.86, 0.82, 0.95], 624)
    right.mesh.position.set(WIDTH / 2, 0, middle)
    right.mesh.rotation.y = -Math.PI / 2
    const roof = side(WIDTH, DEPTH, [0.6, 0.55, 0.8], 636)
    roof.mesh.position.set(0, HEIGHT / 2, middle)
    roof.mesh.rotation.x = Math.PI / 2
    const floor = side(WIDTH, DEPTH, [0.72, 0.66, 0.86], 648)
    floor.mesh.position.set(0, -HEIGHT / 2, middle)
    floor.mesh.rotation.x = -Math.PI / 2
    this.sides = [back, left, right, roof, floor]

    this.picture = inkMesh(new THREE.PlaneGeometry(1, ROLL.height), {
      map: roll,
      flat: true,
      id: 660,
      fog: 0,
    })
    this.picture.position.z = ROLL.z
    this.sheet = inkMesh(new THREE.PlaneGeometry(1, ROLL.height + 0.1), {
      color: 0xfff3d6,
      flat: true,
      id: 670,
      fog: 0,
    })
    this.sheet.position.z = ROLL.z - 0.03
    this.rails = [1, -1].map((end) => {
      const rail = inkMesh(block([1, 0.09, 0.14], [0, 0, 0]), {
        color: 0xf0628a,
        flat: true,
        id: 684 + end * 4,
        fog: 0,
      })
      rail.position.set(0, end * (ROLL.height / 2 + 0.12), ROLL.z)
      return rail
    })
    this.spindles = [-1, 1].map(() => spindle())
    this.object.add(this.picture, this.sheet, ...this.rails, ...this.spindles)
    this.reshape(ROLL.aspect)
  }

  tint(paper: string) {
    this.paper.set(paper)
    this.sides.forEach(({ mesh, tone }) => {
      const material = mesh.material as THREE.ShaderMaterial
      const color = material.uniforms.uColor.value as THREE.Color
      color.set(paper)
      color.r *= tone[0]
      color.g *= tone[1]
      color.b *= tone[2]
    })
  }

  reshape(aspect: number) {
    const width = ROLL.height * aspect
    this.picture.scale.x = width
    this.sheet.scale.x = width + 0.5
    this.rails.forEach((rail) => (rail.scale.x = width + 0.86))
    this.spindles.forEach((group, i) =>
      group.position.set((i ? 1 : -1) * (width / 2 + 0.24), 0, ROLL.z + 0.02),
    )
  }

  wind(angle: number) {
    this.spindles.forEach((group) => (group.rotation.y = angle))
  }
}

function spindle() {
  const group = new THREE.Group()
  const paper = inkMesh(
    new THREE.CylinderGeometry(0.13, 0.13, ROLL.height + 0.08, 9),
    { color: 0xfff3d6, id: 700, fog: 0, hatch: 0.5 },
  )
  const rod = inkMesh(
    new THREE.CylinderGeometry(0.055, 0.055, ROLL.height + 0.72, 12),
    { color: 0xffc933, id: 712, fog: 0 },
  )
  const caps = [1, -1].map((end) => {
    const cap = inkMesh(new THREE.SphereGeometry(0.1, 14, 10), {
      color: 0x17898a,
      id: 724,
      fog: 0,
    })
    cap.position.y = end * (ROLL.height / 2 + 0.4)
    return cap
  })
  group.add(paper, rod, ...caps)
  return group
}
