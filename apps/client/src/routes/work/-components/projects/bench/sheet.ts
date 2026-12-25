import * as THREE from 'three'

import { inkMesh } from '../../../../-components/story/ink-material'

const PAPER = '#fff3d6'
const INK = '#231545'

export function printedSheet(source: string, width: number, depth: number) {
  const canvas = document.createElement('canvas')
  canvas.width = 4
  canvas.height = 4
  const map = new THREE.CanvasTexture(canvas)
  const mesh = inkMesh(
    new THREE.PlaneGeometry(width, depth).rotateX(-Math.PI / 2),
    { map, flat: true, fog: 0 },
  )
  mesh.position.y = 0.11
  mesh.layers.set(1)
  mesh.visible = false
  const image = new Image()
  image.onload = () => {
    mesh.material.uniforms.uMap.value = print(image)
    mesh.visible = true
  }
  image.src = source
  return mesh
}

function print(image: HTMLImageElement) {
  const canvas = document.createElement('canvas')
  canvas.width = image.naturalWidth
  canvas.height = image.naturalHeight
  const c = canvas.getContext('2d')!
  c.drawImage(image, 0, 0)
  c.globalCompositeOperation = 'multiply'
  c.fillStyle = PAPER
  c.fillRect(0, 0, canvas.width, canvas.height)
  c.globalCompositeOperation = 'screen'
  c.fillStyle = INK
  c.fillRect(0, 0, canvas.width, canvas.height)
  const map = new THREE.CanvasTexture(canvas)
  map.anisotropy = 8
  return map
}
