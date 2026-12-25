import { memo } from 'react'

import {
  INK,
  type Point,
  SHADE,
  area,
  chance,
  drift,
  rough,
  stroke,
  trace,
} from './ink'
import type { Mountain } from './mountain'

type LandscapeProps = {
  mountain: Mountain
}

type Ground = {
  until: number
  colors: readonly [string, string]
  detail: 'snow' | 'rock' | 'grass' | 'forest' | 'fields'
}

const GROUNDS: readonly Ground[] = [
  { until: 0.05, colors: ['#fffaf0', '#f3ecff'], detail: 'snow' },
  { until: 0.2, colors: ['#8e9be0', '#7a86d2'], detail: 'rock' },
  { until: 0.32, colors: ['#a58fdc', '#6fb7a6'], detail: 'rock' },
  { until: 0.42, colors: ['#63bd95', '#4aa88c'], detail: 'grass' },
  { until: 0.66, colors: ['#3a9b86', '#2f8a86'], detail: 'forest' },
  { until: 0.88, colors: ['#8fcb62', '#ffd45c'], detail: 'fields' },
  { until: 2, colors: ['#ffcf4a', '#a5d468'], detail: 'fields' },
]

const TREES = ['#1f7c78', '#2f9d8a', '#3f86b0', '#57b48a']

export const Landscape = memo(function Landscape({ mountain }: LandscapeProps) {
  const { height, phone } = mountain
  const gap = phone ? 104 : 150
  const count = Math.ceil((height + gap * 0.6) / gap)
  return (
    <>
      <Snowfield mountain={mountain} depth={gap * 2} />
      {Array.from({ length: count }, (_, i) => (
        <Hill key={i} mountain={mountain} index={i} gap={gap} />
      ))}
      <path
        d={stroke(
          mountain.sample(
            0,
            mountain.month * (phone ? 5 : 11),
            mountain.silhouette,
          ),
          phone ? 2.4 : 3.8,
        )}
        fill={INK}
      />
    </>
  )
})

type SnowfieldProps = {
  mountain: Mountain
  depth: number
}

function Snowfield({ mountain, depth }: SnowfieldProps) {
  const { cut, sample, silhouette } = mountain
  const slope = sample(0, depth, silhouette)
  return (
    <path
      d={area([...slope, [cut + 20, depth], [cut + 20, -4]])}
      fill="#fffaf0"
    />
  )
}

type HillProps = {
  mountain: Mountain
  index: number
  gap: number
}

function Hill({ mountain, index, gap }: HillProps) {
  const { cutBase, height, silhouette, sample, phone } = mountain
  const top = index * gap + (index ? drift(index * 0.9, 2) * gap * 0.16 : 0)
  const share = top / height
  const ground = GROUNDS.find(({ until }) => share < until) ?? GROUNDS[6]
  const sharp = ground.detail === 'snow' || ground.detail === 'rock'
  const edge = silhouette(top + gap * 0.85)
  const from = Math.max(-24, edge)
  const floor = Math.min(top + gap * 3.4, height + 40)
  const to = cutBase(floor) + 24
  const lean = index % 2 ? 1 : -1
  const drop = gap * (sharp ? 0.75 : 0.42)
  const crest: Point[] = []
  const steps = Math.ceil((to - from) / 9)
  for (let i = 0; i <= steps; i++) {
    const u = i / steps
    const open = from > -24 ? (1 - u) ** 1.6 * gap * 0.85 : 0
    const tilt = lean > 0 ? u : 1 - u
    const bumps = sharp
      ? -Math.abs(rough(u * (phone ? 2.4 : 4.2), index)) * gap * 0.62
      : rough(((to - from) * u) / 230, index) * gap * 0.24
    crest.push([from + (to - from) * u, top + open + tilt * drop * 0.5 + bumps])
  }
  if (index === 0) return null
  const crestAt = (x: number) =>
    crest[
      Math.min(
        crest.length - 1,
        Math.max(0, Math.round(((x - from) / (to - from)) * steps)),
      )
    ][1]
  const color = ground.colors[index % 2]
  return (
    <>
      <path
        d={area([
          ...crest,
          [to, floor],
          ...(edge > -24
            ? sample(top + gap * 0.85, floor, silhouette).reverse()
            : [[-24, floor] as const]),
        ])}
        fill={color}
      />
      <path
        d={shadeOf(crest, gap, lean, index)}
        fill={SHADE}
        opacity={sharp ? 0.26 : 0.16}
      />
      {ground.detail === 'fields' && (
        <Fields crest={crest} gap={gap} index={index} />
      )}
      <path
        d={stroke(
          trace(crest, { shake: 1.4, seed: index }),
          phone ? 2.4 : 3.4,
          {
            seed: index,
          },
        )}
        fill={INK}
      />
      <path
        d={marks(ground.detail, mountain, crestAt, from, gap, index)}
        fill={INK}
        opacity={0.8}
      />
      {!sharp && (
        <Trees
          mountain={mountain}
          crestAt={crestAt}
          from={from}
          gap={gap}
          index={index}
          count={ground.detail === 'forest' ? (phone ? 4 : 11) : phone ? 1 : 3}
        />
      )}
    </>
  )
}

function shadeOf(
  crest: readonly Point[],
  gap: number,
  lean: number,
  seed: number,
) {
  const n = crest.length
  const part = lean > 0 ? crest.slice(0, n * 0.62) : crest.slice(n * 0.38)
  const low = part.map(([x, y], i): Point => {
    const u = i / part.length
    const fall = lean > 0 ? 1 - u : u
    return [x, y + 6 + fall * gap * (0.7 + rough(i / 7, seed + 40) * 0.5)]
  })
  return area([...part, ...low.reverse()])
}

function marks(
  detail: Ground['detail'],
  mountain: Mountain,
  crestAt: (x: number) => number,
  from: number,
  gap: number,
  seed: number,
) {
  const { cutBase, phone, path } = mountain
  const cut = cutBase(crestAt(from + 40))
  const rock = detail === 'rock' || detail === 'snow'
  const count = Math.round(((cut - from) / 100) * (rock ? 7 : 5))
  let out = ''
  for (let i = 0; i < count; i++) {
    const x = from + 10 + chance(seed * 31 + i) * (cut - from - 14)
    const y = crestAt(x) + 14 + chance(seed * 17 + i * 3) * gap * 0.9
    if (Math.abs(path(y) - x) < 18) continue
    const long = (phone ? 0.6 : 1) * (12 + chance(i * 7 + seed) * 26)
    const line: Point[] = rock
      ? [
          [x, y],
          [x - 3 + chance(i) * 9, y + long * 0.5],
          [x + 2 - chance(i + 4) * 10, y + long],
        ]
      : [
          [x, y],
          [x + long * 0.35, y - 1.5],
        ]
    out += stroke(trace(line, { seed: i, step: 6 }), rock ? 2.2 : 2.6, {
      seed: i,
    })
  }
  return out
}

type FieldsProps = {
  crest: readonly Point[]
  gap: number
  index: number
}

function Fields({ crest, gap, index }: FieldsProps) {
  const colors = ['#ffe07a', '#6cc070', '#b9dd74', '#ffcf4a']
  return [1, 2, 3, 4].map((step) => {
    const lower = (k: number) =>
      crest.map(
        ([x, y], i): Point => [
          x,
          y + k * gap * 0.25 + drift(i / 11 + k * 3, index) * 7,
        ],
      )
    const line = lower(step)
    return (
      <g key={step}>
        <path
          d={area([...line, ...lower(step + 1.2).reverse()])}
          fill={colors[(step + index) % 4]}
        />
        <path
          d={stroke(trace(line, { seed: step }), 2.4, { seed: step })}
          fill={INK}
        />
      </g>
    )
  })
}

type TreesProps = {
  mountain: Mountain
  crestAt: (x: number) => number
  from: number
  gap: number
  index: number
  count: number
}

function Trees({ mountain, crestAt, from, gap, index, count }: TreesProps) {
  const { cutBase, cut: narrow, phone, path, detour, ruler } = mountain
  const cut = cutBase(crestAt(from + 40))
  const many = Math.round((count * (cut - ruler)) / (narrow - ruler))
  const trees = Array.from({ length: many }, (_, i) => {
    const x =
      Math.max(from, ruler) +
      8 +
      chance(index * 13 + i * 5) * (cut - ruler - 26)
    const y = crestAt(x) + 6 + chance(index * 7 + i * 11) * gap * 0.75
    const size = (phone ? 0.5 : 1) * (44 + chance(i * 3 + index) * 40)
    return { x, y, size, color: TREES[(i + index) % 4] }
  })
    .filter(
      ({ x, y, size }) =>
        Math.min(Math.abs(path(y) - x), Math.abs(detour(y) - x)) >
          size * 0.34 && Math.abs(path(y - size * 0.6) - x) > size * 0.3,
    )
    .sort((a, b) => a.y - b.y)
  return trees.map(({ x, y, size, color }, i) => {
    const outline = deodar(x, y, size)
    const half = outline.slice(0, outline.length / 2 + 1)
    return (
      <g key={i}>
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
          d={stroke(
            trace(outline, { closed: true, seed: i, step: 5 }),
            phone ? 1.8 : 2.8,
            {
              closed: true,
              seed: i,
            },
          )}
          fill={INK}
          fillRule="evenodd"
        />
      </g>
    )
  })
}

function deodar(x: number, y: number, size: number): Point[] {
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
