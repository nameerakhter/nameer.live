import { memo } from 'react'

import { INK, type Point } from './ink'
import type { Mountain } from './mountain'

const SAND = '#f6c9a6'

type TrailProps = {
  mountain: Mountain
}

export const Trail = memo(function Trail({ mountain }: TrailProps) {
  const { sample, path, detour, detours, height, month, phone } = mountain
  const part = month * 6
  const ways = [
    ...Array.from({ length: Math.ceil(height / part) }, (_, i) =>
      sample(i * part, Math.min(height, (i + 1) * part + 6), path, 5),
    ),
    ...detours.map(({ top, bottom }) => sample(top, bottom, detour, 5)),
  ]
  const width = phone ? 7 : 13
  return [
    { color: INK, thick: width + (phone ? 4 : 7) },
    { color: SAND, thick: width },
  ].map(({ color, thick }) =>
    ways.map((way, i) => (
      <path
        key={`${color}${i}`}
        d={follow(way)}
        fill="none"
        stroke={color}
        strokeWidth={thick}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    )),
  )
})

const follow = (points: readonly Point[]) =>
  `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`
