import * as THREE from 'three'

import { lineMaterial, paperMaterial, shadowMaterial } from './materials'
import { Sheet } from './sheet'

export async function warmUp() {
  THREE.ColorManagement.enabled = false
  const canvas = document.createElement('canvas')
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  })
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace
  const scene = new THREE.Scene()
  const sheet = new Sheet(100, 100, {
    first: 'x',
    x: { fold: 'half', panels: 2 },
    y: { fold: 'flat', panels: 1 },
  })
  const materials = [paperMaterial(0xffffff), shadowMaterial(), lineMaterial()]
  for (const material of materials)
    scene.add(new THREE.Mesh(sheet.geometry, material))
  await renderer.compileAsync(scene, new THREE.PerspectiveCamera())
  for (const material of materials) material.dispose()
  sheet.dispose()
  renderer.dispose()
  renderer.forceContextLoss()
}
