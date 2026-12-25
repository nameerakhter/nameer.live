import * as THREE from 'three'

import { inkMesh } from '../../../../-components/story/ink-material'

type Line = { text: string; size: number; y: number }

type Board = {
  width: number
  height: number
  paint: string
  ink: string
  lines: readonly Line[]
  id: number
  border?: boolean
}

const PIXELS = 150

export function board({ width, height, paint, ink, lines, id, border }: Board) {
  const canvas = document.createElement('canvas')
  canvas.width = width * PIXELS
  canvas.height = height * PIXELS
  const c = canvas.getContext('2d')!
  c.fillStyle = paint
  c.fillRect(0, 0, canvas.width, canvas.height)
  c.fillStyle = ink
  c.strokeStyle = ink
  if (border) {
    c.lineWidth = 0.05 * PIXELS
    c.strokeRect(
      0.14 * PIXELS,
      0.14 * PIXELS,
      canvas.width - 0.28 * PIXELS,
      canvas.height - 0.28 * PIXELS,
    )
  }
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  for (const { text, size, y } of lines) {
    c.font = `${size * PIXELS}px "Yatra One", "Yatra Hindi"`
    c.fillText(text, canvas.width / 2, y * PIXELS, canvas.width * 0.88)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.anisotropy = 8
  return inkMesh(new THREE.PlaneGeometry(width, height), {
    map: texture,
    flat: true,
    fog: 0.5,
    id,
  })
}
