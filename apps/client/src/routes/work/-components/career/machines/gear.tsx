import { Shape } from '../drawn'
import { oval } from '../ink'

import { PAINT } from './palette'

type GearProps = {
  x: number
  y: number
  r: number
  color: string
}

export function Gear({ x, y, r, color }: GearProps) {
  const teeth = 8
  const rim = Array.from({ length: teeth * 4 }, (_, i) => {
    const angle = ((i + 0.5) / (teeth * 4)) * Math.PI * 2
    const reach = i % 4 < 2 ? r * 1.24 : r
    return [x + Math.cos(angle) * reach, y + Math.sin(angle) * reach] as const
  })
  return (
    <>
      <Shape points={rim} fill={color} width={3.5} />
      <Shape points={oval(x, y, r * 0.36)} fill={PAINT.cream} width={3} />
    </>
  )
}
