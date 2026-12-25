import { INK, type Point, SHADE, area, rough, stroke } from './ink'

type HollowProps = React.PropsWithChildren<{
  wall: string
  seed: number
}>

const FLOOR = 214

export function Hollow({ wall, seed, children }: HollowProps) {
  const outer = cave(seed, 1)
  const inner = cave(seed, 0.955)
  return (
    <svg viewBox="-22 -26 444 274" aria-hidden className="climb-machine w-full">
      <path d={area(outer)} fill={SHADE} />
      <path d={area(inner)} fill={wall} className="climb-wall" />
      <path
        d={area(inner.map(([x, y]): Point => [x, Math.max(y, FLOOR)]))}
        fill="#6b4fb3"
      />
      {children}
      <path
        d={stroke(outer, 6, { closed: true, seed })}
        fill={INK}
        fillRule="evenodd"
      />
    </svg>
  )
}

function cave(seed: number, size: number): Point[] {
  const count = 84
  return Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2
    const cos = Math.cos(angle)
    const sin = Math.sin(angle)
    const bump =
      sin > 0.55 ? 0 : rough(i / 5, seed) * 7 * Math.sin((i / count) * Math.PI)
    const x = 200 + Math.sign(cos) * Math.abs(cos) ** 0.4 * (211 + bump) * size
    const y =
      110 +
      (1 - size) * 60 +
      Math.sign(sin) * Math.abs(sin) ** 0.4 * (127 + bump) * size
    return [x, y] as const
  })
}
