import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

import { HANDLES } from './handles'
import { blockMaterial, foamMaterial, lacquerMaterial, rubberMaterial, woodMaterial } from './stamp-materials'
import { turnGeometry } from './turned'

export type Stamp = {
  id: string
  group: THREE.Group
  body: THREE.Group
  radius: number
  width: number
  height: number
  die: THREE.Texture
  ink: THREE.Color
  home: THREE.Vector3
  hop: number
  hopSpeed: number
  tilt: THREE.Vector2
  tiltSpeed: THREE.Vector2
}

type StampOptions = {
  id: string
  die: THREE.Texture
  ink: string
  width: number
  height: number
  round: boolean
}

export function createStamp({ id, die, ink, width, height, round }: StampOptions): Stamp {
  const group = new THREE.Group()
  const body = new THREE.Group()
  group.add(body)
  const radius = round ? width / 2 : Math.min(width, height) / 2
  const block = 0.36

  const shape = (depth: number, inset: number, soften: number) =>
    round
      ? turnGeometry([[depth, radius - inset, radius - inset, soften, '#ffffff']], 72)
      : new RoundedBoxGeometry(width - inset * 2, depth, height - inset * 2, 4, Math.min(0.07, depth / 2.2)).translate(0, depth / 2, 0)

  const rubber = new THREE.Mesh(shape(0.13, 0.06, 14), rubberMaterial)
  const foam = new THREE.Mesh(shape(0.12, 0.02, 6), foamMaterial)
  foam.position.y = 0.12
  const wood = new THREE.Mesh(shape(block, -0.03, 7), round ? woodMaterial : blockMaterial)
  wood.position.y = 0.23
  const handle = new THREE.Mesh(turnGeometry(HANDLES[id] ?? HANDLES.counter, 72), lacquerMaterial)
  handle.position.y = 0.23 + block - 0.02
  body.add(rubber, foam, wood, handle)

  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height).rotateX(-Math.PI / 2),
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(ink).multiplyScalar(0.6),
      alphaMap: die,
      alphaTest: 0.5,
      side: THREE.BackSide,
      roughness: 0.18,
      clearcoat: 1,
    }),
  )
  face.position.y = -0.012
  body.add(face)

  for (const mesh of [rubber, foam, wood, handle]) mesh.castShadow = mesh.receiveShadow = true
  return {
    id,
    group,
    body,
    radius: Math.max(width, height) / 2,
    width,
    height,
    die,
    ink: new THREE.Color(ink),
    home: new THREE.Vector3(),
    hop: 0,
    hopSpeed: 0,
    tilt: new THREE.Vector2(),
    tiltSpeed: new THREE.Vector2(),
  }
}

