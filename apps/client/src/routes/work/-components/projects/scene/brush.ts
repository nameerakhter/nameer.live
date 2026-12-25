import * as THREE from 'three'

const INK = '#231545'

export type Brush = CanvasRenderingContext2D

export function painted(
  width: number,
  height: number,
  paint: (c: Brush) => void,
) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const c = canvas.getContext('2d')!
  c.lineJoin = c.lineCap = 'round'
  c.strokeStyle = INK
  paint(c)
  const texture = new THREE.CanvasTexture(canvas)
  texture.anisotropy = 8
  return texture
}

export function shape(
  c: Brush,
  points: readonly (readonly [number, number])[],
  fill: string,
  line = 7,
) {
  c.beginPath()
  points.forEach(([x, y]) => c.lineTo(x, y))
  c.closePath()
  finish(c, fill, line)
}

export function oval(
  c: Brush,
  x: number,
  y: number,
  rx: number,
  ry: number,
  fill: string,
  line = 7,
) {
  c.beginPath()
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
  finish(c, fill, line)
}

export function petal(
  c: Brush,
  length: number,
  width: number,
  fill: string,
  line = 6,
) {
  c.beginPath()
  c.moveTo(0, 0)
  c.bezierCurveTo(length * 0.25, -width, length * 0.8, -width, length, 0)
  c.bezierCurveTo(length * 0.8, width, length * 0.25, width, 0, 0)
  finish(c, fill, line)
}

export function flower(
  c: Brush,
  x: number,
  y: number,
  size: number,
  colors: readonly [string, string, string],
  from = 0,
  to = Math.PI * 2,
  count = 12,
) {
  c.save()
  c.translate(x, y)
  const layers = [
    { length: size, width: size * 0.22, fill: colors[0], shift: 0 },
    { length: size * 0.66, width: size * 0.17, fill: colors[1], shift: 0.5 },
  ]
  for (const { length, width, fill, shift } of layers)
    for (let i = 0; i < count; i++) {
      c.save()
      c.rotate(from + ((to - from) * (i + shift)) / count)
      petal(c, length, width, fill)
      c.restore()
    }
  oval(c, 0, 0, size * 0.24, size * 0.24, colors[2])
  c.restore()
}

function finish(c: Brush, fill: string, line: number) {
  c.fillStyle = fill
  c.fill()
  if (!line) return
  c.lineWidth = line
  c.stroke()
}
