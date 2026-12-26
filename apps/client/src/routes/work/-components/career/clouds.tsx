import { memo } from 'react'

import { INK, area, chance, oval, trace } from './ink'
import type { Mountain } from './mountain'

type CloudsProps = {
  mountain: Mountain
}

const AT = [1.8, 5.4, 9.6, 15, 21.5]

export const Clouds = memo(function Clouds({ mountain }: CloudsProps) {
  const { month, phone, ruler, face } = mountain
  if (phone) return null
  return AT.map((months, i) => {
    const size = Math.min(0.92, face / 420) * (0.8 + chance(i + 2) * 0.5)
    return (
      <svg
        key={months}
        aria-hidden
        width={260 * size}
        height={120 * size}
        viewBox="-10 -10 260 120"
        className="climb-cloud absolute"
        style={{
          left: ruler + (chance(i * 3) * 0.3 - 0.12) * face,
          top: months * month,
          animationDelay: `${i * -9}s`,
        }}
      >
        <Cloud seed={i * 7} />
      </svg>
    )
  })
})

export function Cloud({ seed }: { seed: number }) {
  const puffs = Array.from({ length: 7 }, (_, i) => {
    const u = i / 6
    const r = 18 + Math.sin(u * Math.PI) * 24 + chance(seed + i) * 8
    return { x: 24 + u * 192, y: 74 - r * 0.55, r }
  })
  const shape = (grow: number, dy = 0) =>
    puffs
      .map(({ x, y, r }) =>
        area(
          trace(oval(x, y + dy, r + grow, (r + grow) * 0.9), {
            closed: true,
            seed: x,
          }),
        ),
      )
      .join('')
  return (
    <>
      <path d={shape(4)} fill={INK} />
      <path d={shape(0)} fill="#c3b4f0" />
      <path d={shape(-6, -5)} fill="#fffaf0" />
    </>
  )
}
