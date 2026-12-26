import { clamp } from '../../../-components/story/math'
import type { Point } from '../career/ink'

export type Way = ReturnType<typeof createWay>

type Stop = readonly [x: number, y: number, size: number]

const WIDE: readonly Stop[] = [
  [0.2, 0.775, 1],
  [0.27, 0.865, 1],
  [0.4, 0.895, 0.96],
  [0.52, 0.835, 0.82],
  [0.55, 0.76, 0.66],
  [0.48, 0.71, 0.55],
  [0.46, 0.67, 0.48],
  [0.55, 0.635, 0.41],
  [0.66, 0.605, 0.35],
  [0.7, 0.575, 0.3],
]

const TALL: readonly Stop[] = [
  [0.36, 0.84, 1],
  [0.5, 0.905, 1],
  [0.72, 0.91, 0.97],
  [0.87, 0.865, 0.9],
  [0.88, 0.805, 0.82],
  [0.78, 0.76, 0.74],
  [0.72, 0.72, 0.67],
  [0.75, 0.68, 0.61],
  [0.81, 0.635, 0.56],
  [0.76, 0.58, 0.52],
]

const PARTS = 24

export function createWay(width: number, height: number) {
  const tall = width < 768 && height > width
  const stops = tall ? TALL : WIDE
  const spots = stops.slice(0, -1).flatMap((_, i) =>
    Array.from({ length: PARTS }, (_, k) => {
      const [x, y, size] = between(stops, i, k / PARTS)
      return { x: x * width, y: y * height, size }
    }),
  )
  const walked = [0]
  for (let i = 1; i < spots.length; i++) {
    const [a, b] = [spots[i - 1], spots[i]]
    walked.push(walked[i - 1] + Math.hypot(b.x - a.x, b.y - a.y) / b.size)
  }

  const at = (share: number) => {
    const goal = clamp(share) * walked[walked.length - 1]
    const found = walked.findIndex((distance) => distance >= goal)
    const i = Math.max(1, found)
    const u = (goal - walked[i - 1]) / (walked[i] - walked[i - 1])
    const [a, b] = [spots[i - 1], spots[i]]
    return {
      x: a.x + (b.x - a.x) * u,
      y: a.y + (b.y - a.y) * u,
      size: a.size + (b.size - a.size) * u,
      facing: b.x < a.x ? -1 : 1,
      walked: goal,
    }
  }

  const ribbon = (thick: number): Point[] => {
    const side = (sign: 1 | -1) =>
      spots.map(({ x, y, size }, i): Point => {
        const a = spots[Math.max(0, i - 1)]
        const b = spots[Math.min(spots.length - 1, i + 1)]
        const length = Math.hypot(b.x - a.x, b.y - a.y) || 1
        const half = (thick * size ** (tall ? 2.7 : 1.8) * sign) / 2
        return [
          x - ((b.y - a.y) / length) * half,
          y + ((b.x - a.x) / length) * half * 0.6,
        ]
      })
    return [...side(1), ...side(-1).reverse()]
  }

  return { tall, at, ribbon, end: spots[spots.length - 1] }
}

function between(stops: readonly Stop[], i: number, u: number): Stop {
  const last = stops.length - 1
  const [p, a, b, n] = [i - 1, i, i + 1, i + 2].map(
    (k) => stops[Math.min(last, Math.max(0, k))],
  )
  const mix = (k: 0 | 1 | 2) =>
    0.5 *
    (2 * a[k] +
      (b[k] - p[k]) * u +
      (2 * p[k] - 5 * a[k] + 4 * b[k] - n[k]) * u * u +
      (3 * a[k] - p[k] - 3 * b[k] + n[k]) * u * u * u)
  return [mix(0), mix(1), mix(2)]
}
