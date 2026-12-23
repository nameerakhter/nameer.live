import * as THREE from 'three'

import type { Lamp } from './layout'

export function buildFlames(lamps: Lamp[], material: THREE.Material) {
  const plane = new THREE.PlaneGeometry(1, 1)
  const g = new THREE.InstancedBufferGeometry()
  g.index = plane.index
  g.setAttribute('position', plane.attributes.position)
  g.setAttribute(
    'aLamp',
    new THREE.InstancedBufferAttribute(
      new Float32Array(lamps.flatMap((l) => [l.x, l.y, l.z])),
      3,
    ),
  )
  g.instanceCount = lamps.length
  const mesh = new THREE.Mesh(g, material)
  mesh.frustumCulled = false
  mesh.renderOrder = 3
  return mesh
}
