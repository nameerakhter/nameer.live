import { memo } from 'react'

import { Cloud } from '../career/clouds'
import { Deodar } from '../career/deodar'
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

import { FarMountain } from './far-mountain'
import { Office, Postbox } from './office'
import type { Way } from './way'

type SceneProps = {
  width: number
  height: number
  way: Way
}

const SKY = ['#a9a2ec', '#c6b2f0', '#f0b9d6', '#ffc0b8', '#ffcfa0', '#ffe39a']
const TREES = ['#1f7c78', '#2f9d8a', '#3f86b0', '#57b48a']

export const Scene = memo(function Scene({ width, height, way }: SceneProps) {
  const { tall, ribbon, end } = way
  const road = (thick: number) =>
    area(trace(ribbon(thick), { closed: true, shake: 0.8, step: 7 }))
  const wide = tall ? 34 : Math.min(54, width * 0.045)
  const ground = (share: number, swell: number, seed: number) =>
    Array.from({ length: 60 }, (_, i): Point => {
      const x = -20 + ((width + 40) * i) / 59
      return [x, height * share + rough(x / 210, seed) * height * swell]
    })
  const spots = Array.from({ length: 40 }, (_, i) => way.at(i / 39))
  const far = spots.filter(({ y }) => y < height * 0.72)
  const clear = (road: typeof spots, x: number, space: number) =>
    road.every((spot) => Math.abs(spot.x - x) > space)
  const up = tall
    ? Math.min(height * 0.42, height * 0.67 - 160)
    : Math.min(height * 0.6, width * 0.36)
  const cloud = tall ? 1 : Math.min(1, width / 1300)
  const office = tall
    ? Math.min(0.8, width / 540)
    : Math.min(1.24, height / 500, width / 1060)

  return (
    <svg
      aria-hidden
      width={width}
      height={height}
      className="absolute inset-0 overflow-hidden"
    >
      <Sky width={width} height={height} />
      <circle
        cx={width * (tall ? 0.32 : 0.55)}
        cy={height * (tall ? 0.43 : 0.42)}
        r={height * (tall ? 0.09 : 0.15)}
        fill="#fff3d6"
      />
      <Hill line={ground(0.5, 0.09, 12)} floor={height} color="#8e9be0" />
      <Hill line={ground(0.56, 0.06, 31)} floor={height} color="#7a6cc8" />
      <FarMountain
        foot={height * 0.67}
        up={up}
        reach={up * (tall ? 0.72 : 0.8)}
        start={end}
      />
      <Drift
        x={width * (tall ? 0.04 : 0.38)}
        y={height * (tall ? 0.36 : 0.18)}
        size={(tall ? 0.42 : 0.8) * cloud}
        seed={4}
      />
      {(!tall || height > 520) && (
        <Drift
          x={width * (tall ? 0.76 : 0.86)}
          y={tall ? Math.max(height * 0.27, 184) : height * 0.3}
          size={(tall ? 0.36 : 0.66) * cloud}
          seed={11}
        />
      )}
      <Hill line={ground(0.61, 0.035, 5)} floor={height} color="#57b48a" />
      <Wood
        width={width}
        from={0.62}
        to={0.66}
        height={height}
        size={0.075}
        count={tall ? 16 : 24}
        seed={3}
        keep={(x, reach) => !tall || clear(far, x, reach * 0.4 + 14)}
      />
      <Hill line={ground(0.69, 0.04, 17)} floor={height} color="#ffd45c" />
      <Rows width={width} height={height} from={0.71} />
      <Hill line={ground(0.79, 0.03, 23)} floor={height} color="#a5d468" />
      <path d={road(wide + (tall ? 6 : 8))} fill={INK} />
      <path d={road(wide)} fill="#f6c9a6" />
      <Wood
        width={width}
        from={0.79}
        to={0.84}
        height={height}
        size={tall ? 0.13 : 0.2}
        count={tall ? 3 : 7}
        seed={8}
        keep={(x, reach) =>
          x > width * 0.36 && clear(spots, x, reach * 0.4 + 30)
        }
      />
      <g
        transform={`translate(${width * (tall ? 0.3 : 0.17)} ${height * (tall ? 0.855 : 0.79)}) scale(${office})`}
      >
        <Office />
        {!tall && (
          <g transform="translate(200 16)">
            <Postbox />
          </g>
        )}
      </g>
      <Grass width={width} height={height} way={way} />
    </svg>
  )
})

type SkyProps = {
  width: number
  height: number
}

function Sky({ width, height }: SkyProps) {
  return SKY.map((color, i) => {
    const top = (i / SKY.length) * height * 0.62
    const line = Array.from({ length: 30 }, (_, k): Point => {
      const x = (k / 29) * width
      return [x, i ? top + rough(x / 260, i) * 5 : -4]
    })
    return (
      <path
        key={color}
        d={area([...line, [width, height * 0.7], [0, height * 0.7]])}
        fill={color}
      />
    )
  })
}

type HillProps = {
  line: readonly Point[]
  floor: number
  color: string
}

function Hill({ line, floor, color }: HillProps) {
  const [first] = line
  const last = line[line.length - 1]
  const seed = first[1]
  const shade = line.map(
    ([x, y], i): Point => [x, y + 5 + Math.abs(rough(i / 5, seed)) * 26],
  )
  return (
    <>
      <path
        d={area([...line, [last[0], floor], [first[0], floor]])}
        fill={color}
      />
      <path
        d={area([...line, ...shade.reverse()])}
        fill={SHADE}
        opacity={0.17}
      />
      <path d={stroke(trace(line, { seed }), 3.2, { seed })} fill={INK} />
    </>
  )
}

type DriftProps = {
  x: number
  y: number
  size: number
  seed: number
}

function Drift({ x, y, size, seed }: DriftProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <Cloud seed={seed} />
    </g>
  )
}

type WoodProps = {
  width: number
  height: number
  from: number
  to: number
  size: number
  count: number
  seed: number
  keep: (x: number, size: number) => boolean
}

function Wood({ width, height, from, to, size, count, seed, keep }: WoodProps) {
  return Array.from({ length: count }, (_, i) => ({
    x: width * chance(seed + i * 3.1),
    y: height * (from + (to - from) * chance(seed * 5 + i * 7)),
    size: height * size * (0.75 + chance(i + seed) * 0.5),
    color: TREES[(i + seed) % 4],
  }))
    .filter((tree) => keep(tree.x, tree.size))
    .sort((a, b) => a.y - b.y)
    .map((tree, i) => (
      <Deodar key={i} {...tree} seed={i} width={size > 0.1 ? 2.8 : 1.9} />
    ))
}

type RowsProps = {
  width: number
  height: number
  from: number
}

function Rows({ width, height, from }: RowsProps) {
  const rows = Array.from({ length: 5 }, (_, i) =>
    Array.from({ length: 40 }, (_, k): Point => {
      const x = (k / 39) * width
      return [
        x,
        height * (from + 0.018 * i * (1 + i * 0.12)) +
          rough(x / 210, 17) * height * 0.035,
      ]
    }),
  )
  return (
    <path
      d={rows
        .map((row, i) => stroke(trace(row, { seed: i }), 1.8, { seed: i }))
        .join('')}
      fill={INK}
      opacity={0.45}
    />
  )
}

type GrassProps = SceneProps

function Grass({ width, height, way }: GrassProps) {
  const spots = Array.from({ length: 60 }, (_, i) => way.at(i / 59))
  const blades = Array.from({ length: Math.round(width / 16) }, (_, i) => {
    const x = chance(i * 3.3) * width
    const y = height * (0.83 + chance(i * 1.7) * 0.15)
    const near = spots.some(
      (spot) => Math.hypot(spot.x - x, (spot.y - y) * 2.4) < 44 * spot.size,
    )
    if (near) return ''
    const long = 7 + chance(i) * 9
    return [-0.6, 0, 0.6]
      .map((lean) =>
        stroke(
          trace(
            [
              [x + lean * 5, y],
              [x + lean * long * 1.3, y - long],
            ],
            { step: 5 },
          ),
          2.6,
          { seed: i },
        ),
      )
      .join('')
  })
  return <path d={blades.join('')} fill="#1f7c78" />
}
