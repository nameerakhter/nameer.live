import { center, type Formation, type Place, type Rect } from './types'

const FONT = '"Anek Latin Variable", sans-serif'
const INK = 120

export const spell = (
  section: Rect,
  box: Rect,
  lines: string[],
  count: number,
  height: number,
): Formation => {
  const places = fillText(box, lines, count, height)
  return {
    rect: section,
    count,
    arrange: ({ owners, match }) => match(owners, places),
  }
}

const fillText = (
  box: Rect,
  lines: string[],
  count: number,
  height: number,
) => {
  const solid = drawText(box, lines)
  const grid = (step: number) => {
    const found: Place[] = []
    const rise = step * 0.866
    for (let row = 0; row * rise < box.h; row++) {
      for (let px = row % 2 ? step / 2 : 0; px < box.w; px += step) {
        if (solid(px, row * rise)) {
          found.push({ x: box.x + px, y: box.y + row * rise })
        }
      }
    }
    return found
  }

  let step = height * 0.34
  let places = grid(step)
  for (let k = 0; k < 5 && places.length > 0; k++) {
    step = Math.max(height * 0.25, step * Math.sqrt(places.length / count))
    places = grid(step)
  }
  if (places.length === 0) places.push(center(box))
  const jitter = () => (Math.random() - 0.5) * step * 0.2
  return places.map((p) => ({ x: p.x + jitter(), y: p.y + jitter() }))
}

const drawText = (box: Rect, lines: string[]) => {
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.ceil(box.w))
  canvas.height = Math.max(1, Math.ceil(box.h))
  const pen = canvas.getContext('2d', { willReadFrequently: true })
  if (!pen) return () => false
  const gap = lines.length > 1 ? box.h * 0.07 : 0
  const lineHeight = (box.h - gap * (lines.length - 1)) / lines.length
  pen.font = `800 200px ${FONT}`
  lines.forEach((line, k) => {
    const m = pen.measureText(line)
    const width = m.actualBoundingBoxLeft + m.actualBoundingBoxRight || 1
    const tall = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent || 1
    const sx = Math.min(box.w / width, (lineHeight / tall) * 1.5)
    const sy = Math.min(lineHeight / tall, sx * 1.6)
    const top = k * (lineHeight + gap) + (lineHeight - tall * sy) / 2
    pen.setTransform(sx, 0, 0, sy, (box.w - width * sx) / 2, top)
    pen.fillText(line, m.actualBoundingBoxLeft, m.actualBoundingBoxAscent)
  })
  const { data } = pen.getImageData(0, 0, canvas.width, canvas.height)
  return (x: number, y: number) =>
    data[(Math.floor(y) * canvas.width + Math.floor(x)) * 4 + 3] > INK
}
