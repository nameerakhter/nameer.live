import { Tent } from '../career/camps'
import {
  INK,
  type Point,
  SHADE,
  area,
  chance,
  rough,
  stroke,
  trace,
} from '../career/ink'

type FarMountainProps = {
  foot: number
  up: number
  reach: number
  start: { x: number; y: number }
}

const SNOW = 0.44
const LAYERS = [
  { from: SNOW, color: '#8e9be0' },
  { from: 0.63, color: '#63bd95' },
  { from: 0.8, color: '#3a9b86' },
]

export function FarMountain({ foot, up, reach, start }: FarMountainProps) {
  const top = foot - up
  const half = (share: number) => reach * share ** 1.15
  const sway = (share: number) =>
    Math.sin(share * 15 + 1.7) * half(share) * 0.42 - reach * 0.04 * share
  const low = (start.y - top) / up
  const x = start.x - sway(low)
  const edge = (side: 1 | -1) =>
    Array.from({ length: 34 }, (_, i): Point => {
      const share = i / 33
      const jag = Math.abs(rough(i / 4, side + 6)) * reach * 0.07
      return [
        x + side * (half(share) + jag * Math.min(1, share * 6)),
        top + up * share,
      ]
    })
  const outline = [...edge(-1).reverse(), ...edge(1)]
  const level = (share: number, seed: number) =>
    Array.from({ length: 40 }, (_, i): Point => {
      const u = (i / 39) * 2 - 1
      return [
        x + u * reach * 1.1,
        top + up * share + rough(u * 4, seed) * up * 0.05,
      ]
    })
  const under = [
    [x + reach * 1.2, foot + 4],
    [x - reach * 1.2, foot + 4],
  ] as const
  const creases = Array.from({ length: 26 }, (_, i) => {
    const share = 0.12 + chance(i * 5) * 0.7
    const cx = x + (chance(i * 3 + 1) * 2 - 1) * half(share) * 0.8
    const cy = top + up * share
    const long = up * (0.05 + chance(i + 9) * 0.09)
    return stroke(
      trace(
        [
          [cx, cy],
          [cx + (cx - x) * 0.05 + 3, cy + long * 0.5],
          [cx + (cx - x) * 0.09, cy + long],
        ],
        { seed: i, step: 5 },
      ),
      2.2,
      { seed: i },
    )
  })
  const turns = Array.from({ length: 70 }, (_, i): Point => {
    const share = low + (0.03 - low) * (i / 69)
    return [x + sway(share), top + up * share]
  })
  const camp = turns.findIndex(([, y]) => y < top + up * (SNOW + 0.02))
  const line = (points: readonly Point[]) =>
    `M${points.map(([px, py]) => `${px.toFixed(1)} ${py.toFixed(1)}`).join('L')}`
  const scale = up / 1500

  return (
    <>
      <clipPath id="crossing-mountain">
        <path d={area(outline)} />
      </clipPath>
      <path d={area(outline)} fill="#fffaf0" />
      <g clipPath="url(#crossing-mountain)">
        {LAYERS.map(({ from, color }, i) => {
          const line = level(from, i + 3)
          return (
            <g key={color}>
              <path d={area([...line, ...under])} fill={color} />
              <path d={stroke(trace(line, { step: 6 }), 2.6)} fill={INK} />
            </g>
          )
        })}
        <path
          d={area([
            [x, top],
            [x + reach * 0.12, top + up * 0.26],
            [x + reach * 0.05, top + up * 0.44],
            [x + reach * 0.3, top + up * 0.68],
            [x + reach * 0.24, foot],
            [x + reach * 1.3, foot],
          ])}
          fill={SHADE}
          opacity={0.24}
        />
        <path d={creases.join('')} fill={INK} opacity={0.85} />
      </g>
      <path
        d={line(turns.slice(0, camp + 1))}
        fill="none"
        stroke={INK}
        strokeWidth={up * 0.024}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path
        d={line(turns.slice(0, camp + 1))}
        fill="none"
        stroke="#f6c9a6"
        strokeWidth={up * 0.012}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path
        d={line(turns.slice(camp + 2))}
        fill="none"
        stroke={INK}
        strokeWidth={up * 0.0085}
        strokeLinecap="round"
        strokeDasharray={`0.1 ${(up * 0.027).toFixed(1)}`}
      />
      <path
        d={stroke(trace(outline, { shake: 0.8, step: 6 }), 3.6)}
        fill={INK}
      />
      <g
        transform={`translate(${turns[camp][0] - 70 * scale * 2.6} ${turns[camp][1] - 122 * scale * 2.6}) scale(${scale * 2.6})`}
      >
        <Tent />
      </g>
    </>
  )
}
