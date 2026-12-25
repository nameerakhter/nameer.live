import { noise } from '../../../-components/story/math'

export type Point = readonly [number, number]

export const INK = '#231545'

export const rule = (
  from: Point,
  to: Point,
  seed: number,
  width = 1.8,
): string => stroke([from, to], width, seed, INK, 0.7)

export function stroke(
  points: readonly Point[],
  width: number,
  seed: number,
  color = INK,
  opacity = 1,
) {
  const path = refine(points)
  const left: string[] = []
  const right: string[] = []
  path.forEach((point, i) => {
    const before = path[Math.max(0, i - 1)]
    const after = path[Math.min(path.length - 1, i + 1)]
    const dx = after[0] - before[0]
    const dy = after[1] - before[1]
    const length = Math.hypot(dx, dy) || 1
    const press = width * (0.36 + noise(i * 0.35, seed * 5.3) * 0.34)
    const shift = (noise(i * 0.22, seed * 9.1 + 30) - 0.5) * 1.8
    const at = (side: number) =>
      `${(point[0] - (dy / length) * (press * side + shift)).toFixed(1)},${(point[1] + (dx / length) * (press * side + shift)).toFixed(1)}`
    left.push(at(1))
    right.push(at(-1))
  })
  return `<polygon points="${[...left, ...right.reverse()].join(' ')}" fill="${color}" opacity="${opacity}"/>`
}

function refine(points: readonly Point[]) {
  return points.flatMap((point, i): Point[] => {
    const next = points[i + 1]
    if (!next) return [point]
    const steps = Math.max(
      1,
      Math.round(Math.hypot(next[0] - point[0], next[1] - point[1]) / 9),
    )
    return Array.from({ length: steps }, (_, k) => [
      point[0] + ((next[0] - point[0]) * k) / steps,
      point[1] + ((next[1] - point[1]) * k) / steps,
    ])
  })
}

export function picture(width: number, height: number, body: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none">${body}</svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}
