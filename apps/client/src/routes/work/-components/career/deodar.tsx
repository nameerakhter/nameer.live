import { INK, type Point, SHADE, area, stroke, trace } from './ink'

type DeodarProps = {
  x: number
  y: number
  size: number
  color: string
  seed: number
  width: number
}

export function Deodar({ x, y, size, color, seed, width }: DeodarProps) {
  const outline = shape(x, y, size)
  const half = outline.slice(0, outline.length / 2 + 1)
  const line = trace(outline, { closed: true, seed, step: 5 })
  return (
    <>
      <path
        d={stroke(
          [
            [x, y - 4],
            [x, y + size * 0.16],
          ],
          size * 0.1,
        )}
        fill={INK}
      />
      <path d={area(outline)} fill={color} />
      <path d={area(half)} fill={SHADE} opacity={0.3} />
      <path
        d={stroke(line, width, { closed: true, seed })}
        fill={INK}
        fillRule="evenodd"
      />
    </>
  )
}

function shape(x: number, y: number, size: number): Point[] {
  const tiers = 4
  const right: Point[] = []
  const left: Point[] = []
  for (let i = 0; i < tiers; i++) {
    const reach = size * (0.09 + (i + 1) * 0.055)
    const low = y - size + ((i + 1) * size) / tiers
    right.push([x + reach, low], [x + reach * 0.5, low - size * 0.04])
    left.push([x - reach, low], [x - reach * 0.5, low - size * 0.04])
  }
  return [[x, y - size * 1.12], ...right, ...left.reverse()]
}
