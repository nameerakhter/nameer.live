import { memo } from 'react'

import { Tent } from './camps'
import { INK, type Point, area, chance, rough, stroke, trace } from './ink'
import type { Mountain } from './mountain'

const BLANK = '#fffaf0'

type PeakProps = {
  mountain: Mountain
  tall: number
}

export const Peak = memo(function Peak({ mountain, tall }: PeakProps) {
  const { width, phone, ruler, face, silhouette } = mountain
  const start = silhouette(0)
  const middle = width * 0.59
  const snow: Point[] = Array.from({ length: 60 }, (_, i) => {
    const x = start + ((width + 30 - start) * i) / 59
    return [x, -7 + rough(x / 60, 4) * 6] as const
  })
  const scale = phone ? 0.42 : Math.min(0.92, face / 290)
  return (
    <svg
      aria-hidden
      width={width}
      height={tall + 30}
      viewBox={`0 ${-tall} ${width} ${tall + 30}`}
      className="pointer-events-none absolute bottom-[-30px] left-0 max-md:z-1"
    >
      {!phone && (
        <>
          <Summit
            x={width * 0.95}
            up={tall * 0.5}
            left={width * 0.3}
            right={width * 0.3}
            seed={3}
          />
          <Summit
            x={middle}
            up={tall * 0.98}
            left={middle - start - 6}
            right={width * 0.56}
            seed={5}
          />
        </>
      )}
      <g
        transform={`translate(${phone ? ruler + 4 : ruler + face * 0.4} ${-10 - 124 * scale}) scale(${scale})`}
      >
        <Tent />
      </g>
      <path
        d={area([
          ...snow,
          ...snow.map(([x]): Point => [x, 7 + rough(x / 22, 9) * 5]).reverse(),
        ])}
        fill={BLANK}
      />
      <path
        d={stroke(trace(snow, { shake: 0.8 }), phone ? 3 : 4.5)}
        fill={INK}
      />
    </svg>
  )
})

type CrestProps = {
  width: number
}

export function Crest({ width }: CrestProps) {
  return (
    <span aria-hidden className="absolute inset-x-0 -top-36 bottom-0 -z-10">
      <svg
        width={width}
        height={150}
        viewBox={`0 -150 ${width} 150`}
        className="block"
      >
        <Summit x={width * 0.84} up={98} left={92} right={110} seed={6} thin />
        <Summit
          x={width * 0.56}
          up={52}
          left={width * 0.9}
          right={width * 0.8}
          seed={8}
          thin
        />
      </svg>
      <span className="absolute inset-x-0 top-[149px] bottom-0 bg-[#fffaf0]" />
    </span>
  )
}

type SummitProps = {
  x: number
  up: number
  left: number
  right: number
  seed: number
  thin?: boolean
}

function Summit({ x, up, left, right, seed, thin = false }: SummitProps) {
  const count = 70
  const line: Point[] = Array.from({ length: count + 1 }, (_, i) => {
    const u = (i / count) * 2 - 1
    const away = Math.abs(u)
    const ragged = rough(u * 5, seed) * up * 0.1 * Math.min(1, away * 5)
    return [
      x + u * (u < 0 ? left : right),
      -up * (1 - away) ** 1.04 + ragged * (1 - away),
    ] as const
  })
  const creases = Array.from({ length: thin ? 5 : 15 }, (_, i) => {
    const at = Math.floor(count * (0.5 + (chance(i + seed * 9) - 0.5) * 0.4))
    const [px, py] = line[at]
    const lean = (at / count - 0.5) * 70
    const from = py + 8 + chance(i * 5 + seed) * up * 0.12
    const long = up * (0.05 + chance(i * 3 + seed) * 0.1)
    return stroke(
      trace(
        [
          [px, from],
          [px + lean * 0.4 + 4, from + long * 0.5],
          [px + lean, from + long],
        ],
        { shake: 2.4, seed: i },
      ),
      thin ? 1.7 : 2.4,
      { seed: i },
    )
  })
  const drawn = trace(line, { shake: 1.2, seed })
  return (
    <>
      <path d={area([...line, [x + right, 6], [x - left, 6]])} fill={BLANK} />
      <path
        d={stroke(drawn, thin ? 2.6 : 4, { seed }) + creases.join('')}
        fill={INK}
      />
    </>
  )
}
