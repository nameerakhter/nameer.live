import { type Brush, flower, oval, painted, petal, shape } from './brush'
import { EYE, WALL } from './measures'

const UNIT = 430
const HEIGHT = WALL.top - WALL.bottom
const PINK = '#f0628a'
const YELLOW = '#ffc933'
const CREAM = '#fff3d6'
const TEAL = '#17898a'
const DEEP = '#0f6a78'
const ORANGE = '#ff8a3c'

export const frontPaint = () =>
  painted(WALL.width * UNIT, HEIGHT * UNIT, (c) => {
    const w = WALL.width * UNIT
    const h = HEIGHT * UNIT
    c.fillStyle = TEAL
    c.fillRect(0, 0, w, h)
    border(c, w, h)
    const x = w / 2
    const y = WALL.top * UNIT
    const corner = 0.62 * UNIT
    const colors = [PINK, CREAM, YELLOW] as const
    const inset = 0.3 * UNIT
    const places = [
      [inset, inset, 0],
      [w - inset, inset, Math.PI / 2],
      [w - inset, h - inset, Math.PI],
      [inset, h - inset, -Math.PI / 2],
    ] as const
    for (const [fx, fy, turn] of places)
      flower(c, fx, fy, corner, colors, turn, turn + Math.PI / 2, 5)
    eye(c, x, y)
  })

function border(c: Brush, w: number, h: number) {
  const band = 0.24 * UNIT
  c.fillStyle = YELLOW
  c.fillRect(0, 0, w, band)
  c.fillRect(0, h - band, w, band)
  c.fillRect(0, 0, band, h)
  c.fillRect(w - band, 0, band, h)
  const across = 22
  const down = 16
  const dx = w / across
  const dy = h / down
  for (let i = 0; i < across; i++) {
    const a = i * dx
    const fill = i % 2 ? PINK : DEEP
    shape(
      c,
      [
        [a, 0],
        [a + dx, 0],
        [a + dx / 2, band * 0.86],
      ],
      fill,
      6,
    )
    shape(
      c,
      [
        [a, h],
        [a + dx, h],
        [a + dx / 2, h - band * 0.86],
      ],
      fill,
      6,
    )
  }
  for (let i = 1; i < down - 1; i++) {
    const a = i * dy
    const fill = i % 2 ? PINK : DEEP
    shape(
      c,
      [
        [0, a],
        [0, a + dy],
        [band * 0.86, a + dy / 2],
      ],
      fill,
      6,
    )
    shape(
      c,
      [
        [w, a],
        [w, a + dy],
        [w - band * 0.86, a + dy / 2],
      ],
      fill,
      6,
    )
  }
  c.lineWidth = 9
  c.strokeRect(band, band, w - band * 2, h - band * 2)
}

function eye(c: Brush, x: number, y: number) {
  const rx = EYE.rx * UNIT
  const ry = EYE.ry * UNIT
  const lashes = 34
  for (let i = 0; i < lashes; i++) {
    const a = (i / lashes) * Math.PI * 2
    c.save()
    c.translate(x + Math.cos(a) * rx * 1.1, y + Math.sin(a) * ry * 1.12)
    c.rotate(Math.atan2(Math.sin(a) * rx, Math.cos(a) * ry))
    petal(c, 0.34 * UNIT, 0.105 * UNIT, i % 2 ? PINK : ORANGE)
    c.restore()
  }
  oval(c, x, y, rx + 0.2 * UNIT, ry + 0.2 * UNIT, CREAM, 9)
  const beads = 44
  for (let i = 0; i < beads; i++) {
    const a = (i / beads) * Math.PI * 2
    oval(
      c,
      x + Math.cos(a) * (rx + 0.115 * UNIT),
      y + Math.sin(a) * (ry + 0.115 * UNIT),
      0.045 * UNIT,
      0.045 * UNIT,
      i % 2 ? DEEP : PINK,
      5,
    )
  }
}

export const crownPaint = () =>
  painted(1600, 560, (c) => {
    c.fillStyle = PINK
    c.fillRect(0, 0, 1600, 560)
    for (const side of [0, 1600]) {
      const turn = side ? Math.PI / 2 : -Math.PI / 2
      flower(c, side, 420, 250, [YELLOW, CREAM, TEAL], turn, turn + Math.PI, 9)
    }
    c.font = '262px "Yatra One"'
    c.textAlign = 'center'
    c.textBaseline = 'alphabetic'
    c.lineWidth = 34
    c.strokeText('Bioscope', 808, 428)
    c.fillStyle = '#231545'
    c.fillText('Bioscope', 814, 438)
    c.fillStyle = YELLOW
    c.fillText('Bioscope', 800, 420)
  })

export const liningPaint = () =>
  painted(512, 512, (c) => {
    c.fillStyle = '#ffffff'
    c.fillRect(0, 0, 512, 512)
    c.strokeStyle = '#8d7bb8'
    const tone = ['#ddd2ea', '#c3b4dc', '#8d7bb8'] as const
    flower(c, 128, 128, 104, tone, 0, Math.PI * 2, 8)
    flower(c, 384, 384, 104, tone, 0, Math.PI * 2, 8)
    for (const [x, y] of [
      [384, 128],
      [128, 384],
    ] as const) {
      shape(
        c,
        [
          [x, y - 40],
          [x + 28, y],
          [x, y + 40],
          [x - 28, y],
        ],
        tone[1],
        5,
      )
      oval(c, x, y, 9, 9, tone[2], 0)
    }
  })

export function plaquePaint(c: Brush, title: string, paper: string) {
  const { width, height } = c.canvas
  c.fillStyle = paper
  c.fillRect(0, 0, width, height)
  c.lineWidth = 8
  c.strokeRect(14, 14, width - 28, height - 28)
  c.fillStyle = '#231545'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  let size = height * 0.62
  do c.font = `${size--}px "Yatra One"`
  while (c.measureText(title).width > width - 90)
  c.fillText(title, width / 2, height * 0.55)
}
