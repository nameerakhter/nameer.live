import { createContext, use } from 'react'

import { INK, type Point, SHADE, area, stroke, trace } from './ink'

export const Boil = createContext(0)

type ShapeProps = {
  points: readonly Point[]
  fill: string
  width?: number
  seed?: number
}

export function Shape({ points, fill, width = 4, seed = 0 }: ShapeProps) {
  const boil = use(Boil)
  const [[x, y]] = points
  const line = trace(points, { closed: true, seed: seed + boil * 5 + x + y })
  return (
    <>
      <path d={area(line)} fill={fill} />
      <path
        d={stroke(line, width, { closed: true, seed: seed + boil })}
        fill={INK}
        fillRule="evenodd"
      />
    </>
  )
}

type LineProps = {
  points: readonly Point[]
  width?: number
  color?: string
}

export function Line({ points, width = 3.5, color = INK }: LineProps) {
  const boil = use(Boil)
  const [[x, y]] = points
  const line = trace(points, { seed: boil * 5 + x + y })
  return <path d={stroke(line, width, { seed: boil })} fill={color} />
}

type ShadeProps = {
  points: readonly Point[]
}

export function Shade({ points }: ShadeProps) {
  return <path d={area(points)} fill={SHADE} opacity={0.32} />
}
