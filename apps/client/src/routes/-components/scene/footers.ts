import type { Ctx } from './lettering'
import { drawLine } from './stock'

const FOOTERS: Record<string, (ctx: Ctx, width: number) => void> = {
  'apuni-sarkar': drawServices,
  'chat-forge': drawCrawl,
  'ai-assistant': drawSources,
  'kumbh-2027': drawRiver,
  nhm: drawHours,
  'stray-reporter': drawTracks,
  research: drawVibration,
}

export function drawFooter(ctx: Ctx, id: string, x: number, y: number, width: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.globalAlpha = 0.62
  ctx.lineWidth = 0.025
  FOOTERS[id](ctx, width)
  ctx.restore()
}

function drawServices(ctx: Ctx, width: number) {
  const columns = 100
  const pitch = width / columns
  for (let i = 0; i < 1000; i++) {
    ctx.fillRect((i % columns) * pitch, Math.floor(i / columns) * 0.066, pitch * 0.62, 0.04)
  }
}

function drawCrawl(ctx: Ctx, width: number) {
  const pages = Math.round(width / 0.85)
  const pitch = width / pages
  for (let i = 0; i < pages; i++) {
    const x = i * pitch
    ctx.strokeRect(x, 0.04, 0.42, 0.54)
    for (let line = 0; line < 3; line++) ctx.fillRect(x + 0.08, 0.15 + line * 0.13, line === 2 ? 0.16 : 0.26, 0.04)
    if (i < pages - 1) drawLine(ctx, x + 0.47, 0.31, x + pitch - 0.05, 0.31)
  }
}

function drawSources(ctx: Ctx, width: number) {
  const marks = Math.round(width / 1.5)
  const pitch = width / marks
  ctx.font = '700 100px "Anek Latin Variable"'
  for (let i = 0; i < marks; i++) {
    ctx.fillRect(i * pitch, 0.4, pitch * 0.62, 0.05)
    ctx.save()
    ctx.translate(i * pitch + pitch * 0.67, 0.34)
    ctx.scale(0.0032, 0.0038)
    ctx.fillText(`[${i + 1}]`, 0, 0)
    ctx.restore()
  }
}

function drawRiver(ctx: Ctx, width: number) {
  ctx.lineWidth = 0.05
  for (let row = 0; row < 4; row++) {
    ctx.beginPath()
    for (let x = 0; x <= width; x += 0.05) ctx.lineTo(x, 0.08 + row * 0.17 + Math.sin(x * 3.1 + row * 1.3) * 0.055)
    ctx.stroke()
  }
}

function drawHours(ctx: Ctx, width: number) {
  const pitch = width / 50
  for (let i = 0; i < 50; i++) {
    ctx.fillRect(i * pitch, i % 10 ? 0.22 : 0, pitch * 0.16, i % 10 ? 0.36 : 0.58)
  }
}

function drawTracks(ctx: Ctx, width: number) {
  const steps = Math.round(width / 0.62)
  for (let i = 0; i < steps; i++) {
    ctx.save()
    ctx.translate(0.2 + (i * width) / steps, i % 2 ? 0.18 : 0.46)
    ctx.rotate(Math.PI / 2 + (i % 2 ? -0.15 : 0.15))
    ctx.beginPath()
    ctx.ellipse(0, 0.05, 0.085, 0.07, 0, 0, Math.PI * 2)
    ctx.fill()
    for (const toe of [-0.1, -0.035, 0.035, 0.1]) {
      ctx.beginPath()
      ctx.ellipse(toe, -0.06 - (0.1 - Math.abs(toe)) * 0.4, 0.026, 0.038, 0, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
  }
}

function drawVibration(ctx: Ctx, width: number) {
  ctx.beginPath()
  for (let x = 0; x <= width; x += 0.016) {
    const sinceKnock = x % 1.45
    const knock = Math.exp(-sinceKnock * 5) * Math.sin(sinceKnock * 95) * 0.3
    ctx.lineTo(x, 0.32 + knock + Math.sin(x * 41) * 0.018 + Math.sin(x * 67) * 0.014)
  }
  ctx.stroke()
}
