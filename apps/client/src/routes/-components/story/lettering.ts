import * as THREE from 'three'

import { inkMesh } from './ink-material'

type Layer = { color: string; depth: number }

function paint(lines: readonly string[], { color, depth }: Layer) {
  const canvas = document.createElement('canvas')
  canvas.width = 2048
  canvas.height = lines.length > 1 ? 1024 : 512
  const c = canvas.getContext('2d')!
  c.fillStyle = color
  c.strokeStyle = color
  c.lineJoin = 'round'
  c.lineWidth = 16
  c.textAlign = 'center'
  c.textBaseline = 'alphabetic'
  c.font = '400px "Yatra One"'
  const widest = Math.max(...lines.map((l) => c.measureText(l).width))
  const size = (400 * 1920) / widest
  c.font = `${size}px "Yatra One"`
  const step = canvas.height / lines.length
  for (let d = depth; d >= 0; d--)
    lines.forEach((line, i) => {
      const y = step * (i + 0.5) + size * 0.34 + d
      c.fillText(line, 1010 + d, y)
      c.strokeText(line, 1010 + d, y)
    })
  const texture = new THREE.CanvasTexture(canvas)
  texture.anisotropy = 8
  return texture
}

export function lettering(
  lines: readonly string[],
  fill: string,
  shade: string,
) {
  const group = new THREE.Group()
  const height = lines.length > 1 ? 0.5 : 0.25
  const layers: Layer[] = [
    { color: fill, depth: 0 },
    { color: shade, depth: 22 },
  ]
  layers.forEach((layer, i) => {
    const mesh = inkMesh(new THREE.PlaneGeometry(1, height), {
      map: paint(lines, layer),
      flat: true,
      id: 1500 + i * 9,
      fog: 0,
    })
    mesh.position.z = -i * 0.004
    mesh.layers.set(1)
    group.add(mesh)
  })
  return group
}
