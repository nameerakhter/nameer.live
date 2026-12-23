import * as THREE from 'three'

import type { Print } from './prints'

const POSTER_BOX = { x: 0.025, y: 0.115, w: 0.95, h: 0.6 }
const TALL_POSTER_BOX = { x: 0.025, y: 0.11, w: 0.95, h: 0.56 }
const FULL_BOX = { x: 0.02, y: 0.04, w: 0.96, h: 0.92 }

export function createTypeMask(print: Print, aspect: number) {
  const isTall = aspect < 1
  const canvas = document.createElement('canvas')
  canvas.width = isTall ? 1100 : 2400
  canvas.height = Math.round(canvas.width / aspect)
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) throw new Error('2D canvas is not available')

  const lines = (isTall && print.tallLines) || print.lines
  const box = !print.isPoster ? FULL_BOX : isTall ? TALL_POSTER_BOX : POSTER_BOX
  const gap = (lines.length > 3 ? 0.018 : 0.025) * canvas.height
  const lineHeight =
    (box.h * canvas.height - gap * (lines.length - 1)) / lines.length

  ctx.fillStyle = '#fff'
  ctx.font = '400 400px "Rozha One"'
  lines.forEach((line, index) => {
    const m = ctx.measureText(line)
    const width = m.actualBoundingBoxLeft + m.actualBoundingBoxRight
    const height = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent
    ctx.setTransform(
      (box.w * canvas.width) / width,
      0,
      0,
      lineHeight / height,
      box.x * canvas.width,
      box.y * canvas.height + index * (lineHeight + gap),
    )
    ctx.fillText(line, m.actualBoundingBoxLeft, m.actualBoundingBoxAscent)
    ctx.resetTransform()
  })

  const texture = new THREE.DataTexture(
    readCoverage(ctx, canvas),
    canvas.width,
    canvas.height,
    THREE.RedFormat,
  )
  texture.unpackAlignment = 1
  texture.minFilter = THREE.LinearMipmapLinearFilter
  texture.magFilter = THREE.LinearFilter
  texture.generateMipmaps = true
  texture.anisotropy = 8
  texture.needsUpdate = true
  return texture
}

function readCoverage(
  ctx: CanvasRenderingContext2D,
  { width, height }: HTMLCanvasElement,
) {
  const { data } = ctx.getImageData(0, 0, width, height)
  const coverage = new Uint8Array(width * height)
  for (let i = 0; i < coverage.length; i++) coverage[i] = data[i * 4 + 3]
  return coverage
}
