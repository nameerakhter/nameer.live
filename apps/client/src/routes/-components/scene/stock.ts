import type { Layout } from './layouts'
import { PRINTED, write, type Ctx } from './lettering'

const RULE = 'rgba(29, 58, 42, 0.2)'
const MARGIN = 'rgba(200, 67, 47, 0.75)'

export function drawStock(ctx: Ctx, { width, height, portrait }: Layout, paper: string) {
  const left = -width / 2
  const top = -height / 2
  ctx.fillStyle = paper
  ctx.fillRect(left, top, width, height)
  for (let i = 0; i < 2600; i++) {
    ctx.strokeStyle = i % 3 ? 'rgba(255,255,240,.22)' : 'rgba(60,76,60,.13)'
    ctx.lineWidth = 0.006 + Math.random() * 0.006
    const x = left + Math.random() * width
    const y = top + Math.random() * height
    const a = Math.random() * 6.3
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.quadraticCurveTo(x + Math.cos(a) * 0.1, y + Math.sin(a) * 0.1, x + Math.cos(a + 0.5) * 0.2, y + Math.sin(a + 0.5) * 0.2)
    ctx.stroke()
  }
  ctx.strokeStyle = RULE
  ctx.lineWidth = 0.014
  const gap = portrait ? 0.62 : 0.6
  for (let y = top + 0.95; y < height / 2 - 0.3; y += gap) drawLine(ctx, left, y, width / 2, y)
  ctx.strokeStyle = MARGIN
  for (const x of [0.36, 0.44]) drawLine(ctx, left + x, top, left + x, height / 2)
  ctx.fillStyle = PRINTED
  ctx.strokeStyle = PRINTED
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
}

export function drawStampHere(ctx: Ctx, { x, z }: { x: number; z: number }, label: string) {
  ctx.lineWidth = 0.035
  ctx.setLineDash([0.15, 0.13])
  ctx.beginPath()
  ctx.arc(x, z, 1.3, 0, Math.PI * 2)
  ctx.stroke()
  ctx.setLineDash([])
  ctx.textAlign = 'center'
  write(ctx, label, x, z + 1.95, { size: 0.5, weight: 600 })
  ctx.textAlign = 'left'
}

export function drawLine(ctx: Ctx, x1: number, y1: number, x2: number, y2: number) {
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.lineTo(x2, y2)
  ctx.stroke()
}
