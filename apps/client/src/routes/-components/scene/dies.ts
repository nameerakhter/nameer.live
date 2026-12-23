import * as THREE from 'three'

import { DISPLAY, TEXT, type Ctx } from './lettering'

const SIZE = 1024

function dieCanvas(width: number, height: number, draw: (ctx: Ctx) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, width, height)
  ctx.translate(width / 2, height / 2)
  ctx.fillStyle = '#fff'
  ctx.strokeStyle = '#fff'
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  draw(ctx)
  return canvas
}

function toTexture(canvas: HTMLCanvasElement) {
  const texture = new THREE.CanvasTexture(canvas)
  texture.anisotropy = 8
  return texture
}

function font(ctx: Ctx, size: number, family = TEXT, weight = 800) {
  ctx.font = `${family === DISPLAY ? 400 : weight} ${size}px ${family}`
}

function ring(ctx: Ctx, radius: number, width: number) {
  ctx.lineWidth = width
  ctx.beginPath()
  ctx.arc(0, 0, radius, 0, Math.PI * 2)
  ctx.stroke()
}

function arcText(ctx: Ctx, text: string, radius: number, centre: number, inward = false, tracking = 4) {
  const widths = [...text].map((c) => ctx.measureText(c).width + tracking)
  const total = widths.reduce((a, b) => a + b, 0) / radius
  let angle = inward ? centre + total / 2 : centre - total / 2
  ;[...text].forEach((char, i) => {
    const half = widths[i] / radius / 2
    angle += inward ? -half : half
    ctx.save()
    ctx.rotate(angle)
    ctx.translate(0, inward ? radius : -radius)
    ctx.fillText(char, 0, 0)
    ctx.restore()
    angle += inward ? -half : half
  })
}

function drawApuni(ctx: Ctx) {
  ring(ctx, 486, 22)
  ring(ctx, 456, 6)
  font(ctx, 92)
  arcText(ctx, 'APUNI SARKAR', 384, 0, false, 14)
  font(ctx, 66)
  arcText(ctx, '1,000+ PUBLIC SERVICES', 386, 0, true, 5)
  ctx.beginPath()
  ctx.arc(0, 0, 318, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#000'
  font(ctx, 290, DISPLAY)
  ctx.fillText('1Cr+', 0, -14)
  font(ctx, 70)
  ctx.fillText('CITIZENS', 0, 150)
}

function drawForge(ctx: Ctx) {
  ctx.beginPath()
  ctx.roundRect(-470, -430, 940, 690, 150)
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(-270, 200)
  ctx.lineTo(-330, 480)
  ctx.lineTo(20, 220)
  ctx.fill()
  ctx.fillStyle = '#000'
  font(ctx, 330, DISPLAY)
  ctx.fillText('Chat', 0, -210)
  ctx.fillText('Forge', 0, 70)
}

function drawAnswered(ctx: Ctx) {
  ctx.lineWidth = 26
  ctx.strokeRect(-488, -300, 976, 600)
  ctx.fillRect(-450, -262, 900, 524)
  ctx.fillStyle = '#000'
  font(ctx, 196)
  ctx.fillText('ANSWERED', 0, -70, 860)
  ctx.fillRect(-420, 60, 840, 10)
  font(ctx, 104)
  ctx.fillText('from the sources', 0, 160, 820)
}

function drawKumbh(ctx: Ctx) {
  ring(ctx, 486, 22)
  font(ctx, 86)
  arcText(ctx, 'HARIDWAR KUMBH', 408, 0, false, 8)
  arcText(ctx, '2027', 412, 0, true, 22)
  ctx.beginPath()
  ctx.moveTo(-88, -190)
  ctx.bezierCurveTo(-88, -130, -250, -110, -250, 50)
  ctx.bezierCurveTo(-250, 190, -120, 262, 0, 262)
  ctx.bezierCurveTo(120, 262, 250, 190, 250, 50)
  ctx.bezierCurveTo(250, -110, 88, -130, 88, -190)
  ctx.fill()
  ctx.beginPath()
  ctx.roundRect(-140, -236, 280, 48, 24)
  ctx.fill()
  for (const tilt of [-0.75, 0, 0.75]) {
    ctx.save()
    ctx.translate(0, -230)
    ctx.rotate(tilt)
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.quadraticCurveTo(-52, -60, 0, -120)
    ctx.quadraticCurveTo(52, -60, 0, 0)
    ctx.fill()
    ctx.restore()
  }
  ctx.strokeStyle = '#000'
  ctx.lineWidth = 22
  for (const y of [0, 66, 132]) {
    ctx.beginPath()
    for (let x = -270; x <= 270; x += 6) ctx.lineTo(x, y + Math.sin(x / 29) * 16)
    ctx.stroke()
  }
}

function drawNhm(ctx: Ctx) {
  ctx.lineWidth = 24
  ctx.beginPath()
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * Math.PI * 2
    ctx.lineTo(Math.cos(a) * 486, Math.sin(a) * 486)
  }
  ctx.closePath()
  ctx.stroke()
  ctx.save()
  ctx.scale(0.92, 0.92)
  ctx.fill()
  ctx.restore()
  ctx.fillStyle = '#000'
  font(ctx, 290, DISPLAY)
  ctx.fillText('50K+', 0, -90)
  font(ctx, 102)
  ctx.fillText('HOURS TRAINED', 0, 92, 760)
  for (let i = 0; i < 12; i++) ctx.fillRect(-330 + i * 57, 190, 34, i % 4 === 0 ? 120 : 74)
}

function drawStray(ctx: Ctx) {
  ring(ctx, 486, 22)
  font(ctx, 88)
  arcText(ctx, 'STRAY REPORTER', 408, 0, false, 8)
  arcText(ctx, 'HELP IS COMING', 412, 0, true, 6)
  ctx.beginPath()
  ctx.moveTo(0, -20)
  ctx.bezierCurveTo(100, -20, 210, 110, 190, 200)
  ctx.bezierCurveTo(170, 280, 70, 220, 0, 220)
  ctx.bezierCurveTo(-70, 220, -170, 280, -190, 200)
  ctx.bezierCurveTo(-210, 110, -100, -20, 0, -20)
  ctx.fill()
  const toes = [
    [-226, -20, -0.5],
    [-88, -148, -0.15],
    [88, -148, 0.15],
    [226, -20, 0.5],
  ]
  for (const [x, y, tilt] of toes) {
    ctx.beginPath()
    ctx.ellipse(x, y, 62, 92, tilt, 0, Math.PI * 2)
    ctx.fill()
  }
}

function drawBearing(ctx: Ctx) {
  ring(ctx, 466, 62)
  ring(ctx, 232, 50)
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2 - Math.PI / 2
    const x = Math.cos(a) * 346
    const y = Math.sin(a) * 346
    ctx.beginPath()
    ctx.arc(x, y, 72, 0, Math.PI * 2)
    ctx.fill()
    if (i !== 2) continue
    ctx.strokeStyle = '#000'
    ctx.lineWidth = 16
    ctx.beginPath()
    ctx.moveTo(x - 60, y - 50)
    ctx.lineTo(x - 8, y - 14)
    ctx.lineTo(x - 20, y + 16)
    ctx.lineTo(x + 46, y + 60)
    ctx.stroke()
    ctx.strokeStyle = '#fff'
  }
  font(ctx, 118)
  ctx.fillText('FAULT', 0, -44, 330)
  ctx.fillText('FOUND', 0, 62, 330)
}

const PROJECT_ART: Record<string, (ctx: Ctx) => void> = {
  'apuni-sarkar': drawApuni,
  'chat-forge': drawForge,
  'ai-assistant': drawAnswered,
  'kumbh-2027': drawKumbh,
  nhm: drawNhm,
  'stray-reporter': drawStray,
  research: drawBearing,
}

export function projectDie(id: string) {
  return toTexture(dieCanvas(SIZE, SIZE, PROJECT_ART[id]))
}

export function createCounterDie(first: number) {
  const today = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
    .format(new Date())
    .toUpperCase()
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = SIZE
  const texture = toTexture(canvas)

  function set(count: number) {
    const face = dieCanvas(SIZE, SIZE, (ctx) => {
      ring(ctx, 486, 24)
      ring(ctx, 452, 6)
      font(ctx, 92)
      arcText(ctx, 'STAMPED BY HAND', 384, 0, false, 8)
      arcText(ctx, 'ONE OF ONE CRORE', 388, 0, true, 6)
      ctx.save()
      ctx.beginPath()
      ctx.arc(0, 0, 440, 0, Math.PI * 2)
      ctx.clip()
      ctx.fillRect(-440, -112, 880, 224)
      ctx.restore()
      ctx.fillStyle = '#000'
      font(ctx, 172)
      ctx.fillText(today, 0, 12, 800)
      ctx.fillStyle = '#fff'
      font(ctx, 124)
      ctx.fillText(`Nº ${count}`, 0, -194, 520)
      font(ctx, 96)
      ctx.fillText('DONE', 0, 192)
    })
    canvas.getContext('2d')!.drawImage(face, 0, 0)
    texture.needsUpdate = true
  }

  set(first)
  return { texture, set }
}

export function yearDie(year: string) {
  return toTexture(
    dieCanvas(720, 330, (ctx) => {
      ctx.lineWidth = 14
      ctx.strokeRect(-346, -151, 692, 302)
      ctx.fillRect(-326, -131, 652, 262)
      ctx.fillStyle = '#000'
      font(ctx, 250, DISPLAY)
      ctx.fillText(year, 0, 14)
    }),
  )
}

export function nameDie(portrait: boolean) {
  const width = 2048
  const height = portrait ? 1140 : 640
  return toTexture(
    dieCanvas(width, height, (ctx) => {
      if (portrait) {
        fitText(ctx, 'Nameer', 0, -height * 0.235, width * 0.94, height * 0.6)
        fitText(ctx, 'Akhter', 0, height * 0.265, width * 0.94, height * 0.6)
        return
      }
      fitText(ctx, 'Nameer', 0, height * 0.05, width * 0.97, height * 1.2)
    }),
  )
}

function fitText(ctx: Ctx, text: string, x: number, y: number, maxWidth: number, maxHeight: number) {
  font(ctx, 100, DISPLAY)
  const size = Math.min((100 * maxWidth) / ctx.measureText(text).width, maxHeight)
  font(ctx, size, DISPLAY)
  ctx.fillText(text, x, y)
}
