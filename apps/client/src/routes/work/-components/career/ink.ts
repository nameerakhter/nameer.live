export type Point = readonly [x: number, y: number]

export const INK = '#231545'
export const SHADE = '#4b2fa0'

const STEP = 9

export function chance(seed: number) {
  const value = Math.sin(seed * 127.1 + 11.7) * 43758.5453
  return value - Math.floor(value)
}

export function drift(t: number, seed = 0) {
  const i = Math.floor(t)
  const f = t - i
  const u = f * f * (3 - 2 * f)
  const a = chance(i + seed * 57.3)
  const b = chance(i + 1 + seed * 57.3)
  return (a + (b - a) * u) * 2 - 1
}

export function rough(t: number, seed = 0) {
  return (
    drift(t, seed) * 0.6 +
    drift(t * 2.7, seed + 3) * 0.28 +
    drift(t * 6.1, seed + 7) * 0.14
  )
}

export function trace(
  points: readonly Point[],
  { closed = false, shake = 1.1, seed = 0, step = STEP } = {},
): Point[] {
  const corners = closed ? [...points, points[0]] : points
  const out: Point[] = []
  let travelled = 0
  for (let i = 0; i < corners.length - 1; i++) {
    const [ax, ay] = corners[i]
    const [bx, by] = corners[i + 1]
    const length = Math.hypot(bx - ax, by - ay)
    const count = Math.max(1, Math.round(length / step))
    for (let k = 0; k < count; k++) {
      const u = k / count
      const s = (travelled + length * u) / 26
      out.push([
        ax + (bx - ax) * u + drift(s, seed + 1.3) * shake,
        ay + (by - ay) * u + drift(s, seed + 9.1) * shake,
      ])
    }
    travelled += length
  }
  if (!closed) out.push(corners[corners.length - 1])
  return out
}

export const area = (points: readonly Point[]) => `M${join(points)}Z`

export function stroke(
  points: readonly Point[],
  width: number,
  { closed = false, seed = 0 } = {},
) {
  const n = points.length
  if (n < 2) return ''
  const left: Point[] = []
  const right: Point[] = []
  for (let i = 0; i < n; i++) {
    const [ax, ay] = points[closed ? (i + n - 1) % n : Math.max(0, i - 1)]
    const [bx, by] = points[closed ? (i + 1) % n : Math.min(n - 1, i + 1)]
    const length = Math.hypot(bx - ax, by - ay) || 1
    const ends = closed ? 1 : Math.min(1, (i + 0.5) / 2.5, (n - i - 0.5) / 2.5)
    const press = 0.78 + drift(i * 0.31, seed + 4.4) * 0.34
    const half = (width / 2) * press * ends
    const nx = (-(by - ay) / length) * half
    const ny = ((bx - ax) / length) * half
    const [x, y] = points[i]
    left.push([x + nx, y + ny])
    right.push([x - nx, y - ny])
  }
  return closed
    ? area(left) + area(right.reverse())
    : area([...left, ...right.reverse()])
}

export const box = (x: number, y: number, w: number, h: number): Point[] => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h],
]

export function oval(cx: number, cy: number, rx: number, ry = rx): Point[] {
  return arc(cx, cy, rx, ry, 0, 360).slice(0, -1)
}

export function arc(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  from: number,
  to: number,
): Point[] {
  const count = Math.max(
    Math.ceil(Math.abs(to - from) / 24),
    Math.ceil((Math.max(rx, ry) * Math.abs(to - from)) / 57 / STEP) + 3,
  )
  return Array.from({ length: count + 1 }, (_, i) => {
    const angle = ((from + ((to - from) * i) / count) * Math.PI) / 180
    return [cx + Math.cos(angle) * rx, cy + Math.sin(angle) * ry]
  })
}

function join(points: readonly Point[]) {
  return points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')
}
