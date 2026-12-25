import * as THREE from 'three'

import { inkMesh } from '../../../../-components/story/ink-material'
import { type Piece, assemble, block } from '../../../../-components/story/kit'
import type { Moment } from '../../../../-components/story/types'

export type Spot = readonly [number, number, number]

export type Floor = {
  board?: number
  add: (group: THREE.Group) => ((walked: number, moment: Moment) => void) | void
}

export const COLOR = {
  ink: 0x231545,
  cream: 0xfff3d6,
  mint: 0x7fd6ae,
  teal: 0x35b3a4,
  yellow: 0xffc21f,
  lamp: 0xffd94d,
  pink: 0xffa3bd,
  sky: 0x7dbcf0,
  blue: 0x5b6fd0,
  violet: 0x8d74dc,
  plum: 0x8a4a7a,
  orange: 0xff8a4d,
  green: 0x3f9d6b,
  red: 0xe8372c,
  night: 0x3b3a7c,
}

export function paint<T extends THREE.Object3D>(object: T, pencil: boolean) {
  object.traverse((child) => {
    if (
      child instanceof THREE.Mesh &&
      child.material instanceof THREE.ShaderMaterial
    )
      child.material.uniforms.uFogAmount.value = pencil ? 1 : 0
  })
  return object
}

export const colour = <T extends THREE.Object3D>(object: T) =>
  paint(object, false)
export const pencil = <T extends THREE.Object3D>(object: T) =>
  paint(object, true)

export const solid = (pieces: readonly Piece[], hatch = 0.5) =>
  colour(inkMesh(assemble(pieces), { hatch, detailScale: 0.4 }))

export const box = (
  size: Spot,
  position: Spot,
  color: number,
  rotation?: Spot,
): Piece => ({ geometry: block(size, position, rotation), color })

export const tube = (
  radius: number,
  height: number,
  [x, y, z]: Spot,
  color: number,
  sides = 24,
): Piece => ({
  geometry: new THREE.CylinderGeometry(radius, radius, height, sides).translate(
    x,
    y,
    z,
  ),
  color,
})

export const ball = (
  radius: number,
  [x, y, z]: Spot,
  color: number,
): Piece => ({
  geometry: new THREE.SphereGeometry(radius, 18, 12).translate(x, y, z),
  color,
})

export function drum([x, y, z]: Spot, radius: number, color: number) {
  return solid(
    [0, 1, 2].flatMap((i) => [
      tube(radius, 0.46, [x, y + 0.24 + i * 0.52, z], color, 30),
      tube(radius * 0.94, 0.06, [x, y + 0.5 + i * 0.52, z], COLOR.cream, 30),
    ]),
  )
}

export function phone([x, y, z]: Spot, screen: number, height = 1.7) {
  const width = height * 0.52
  return solid(
    [
      box([width, height, 0.12], [x, y + height / 2, z], COLOR.night),
      box(
        [width * 0.86, height * 0.86, 0.04],
        [x, y + height / 2, z + 0.07],
        screen,
      ),
      box(
        [width * 0.6, height * 0.12, 0.03],
        [x, y + height * 0.32, z + 0.1],
        COLOR.cream,
      ),
      box(
        [width * 0.6, height * 0.12, 0.03],
        [x, y + height * 0.62, z + 0.1],
        COLOR.cream,
      ),
    ],
    0.2,
  )
}

export function browser([x, y, z]: Spot, screen: number, width = 2) {
  const height = width * 0.66
  return solid(
    [
      box([width, height, 0.12], [x, y + height / 2 + 0.25, z], COLOR.night),
      box(
        [width * 0.92, height * 0.7, 0.04],
        [x, y + height * 0.42 + 0.25, z + 0.07],
        screen,
      ),
      box(
        [width * 0.92, height * 0.12, 0.04],
        [x, y + height * 0.87 + 0.25, z + 0.07],
        COLOR.cream,
      ),
      box([0.2, 0.3, 0.16], [x, y + 0.14, z], COLOR.night),
      box([width * 0.4, 0.08, 0.5], [x, y + 0.04, z], COLOR.night),
    ],
    0.2,
  )
}

export function letter(size = 1) {
  const flap = new THREE.Shape()
  flap.moveTo(-0.36, 0.24)
  flap.lineTo(0.36, 0.24)
  flap.lineTo(0, -0.05)
  flap.closePath()
  const mesh = solid(
    [
      box([0.76, 0.5, 0.05], [0, 0, 0], COLOR.cream),
      {
        geometry: new THREE.ExtrudeGeometry(flap, {
          depth: 0.03,
          bevelEnabled: false,
        }).translate(0, 0, 0.026),
        color: 0xffe0b0,
      },
      {
        geometry: new THREE.CylinderGeometry(0.07, 0.07, 0.04, 12)
          .rotateX(Math.PI / 2)
          .translate(0, -0.03, 0.08),
        color: COLOR.red,
      },
    ],
    0,
  )
  mesh.scale.setScalar(size)
  return mesh
}

export function strip(points: readonly [number, number][], width = 0.3) {
  return points.slice(1).map(([x, z], i): Piece => {
    const [fromX, fromZ] = points[i]
    const length = Math.hypot(x - fromX, z - fromZ)
    return box(
      [length + width, 0.03, width],
      [(x + fromX) / 2, 0.02, (z + fromZ) / 2],
      COLOR.cream,
      [0, -Math.atan2(z - fromZ, x - fromX), 0],
    )
  })
}

export function sign(
  text: string,
  width: number,
  height: number,
  back: string,
) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = Math.round((512 * height) / width)
  const c = canvas.getContext('2d')!
  c.fillStyle = back
  c.fillRect(0, 0, canvas.width, canvas.height)
  c.fillStyle = '#231545'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.font = '100px "Yatra One"'
  const size = Math.min(
    (100 * 440) / c.measureText(text).width,
    canvas.height * 0.72,
  )
  c.font = `${size}px "Yatra One"`
  c.fillText(text, 256, canvas.height * 0.54)
  const map = new THREE.CanvasTexture(canvas)
  map.anisotropy = 8
  return colour(
    inkMesh(new THREE.PlaneGeometry(width, height), { map, flat: true }),
  )
}

export function place<T extends THREE.Object3D>(
  object: T,
  [x, y, z]: Spot,
  scale = 1,
  turn = 0,
) {
  object.position.set(x, y, z)
  object.scale.setScalar(scale)
  object.rotation.y = turn
  return object
}
