import { Fragment, memo } from 'react'

import { INK, type Point, area, arc, stroke, trace } from './ink'
import type { Mountain } from './mountain'
import { startOf, yearOf } from './time'

type FossilsProps = {
  mountain: Mountain
}

const STONE = '#93c2ec'
const YEARS = [startOf('2023-01'), startOf('2022-01'), startOf('2021-01')]

export const Fossils = memo(function Fossils({ mountain }: FossilsProps) {
  const { width, phone, y, cutBase } = mountain
  const scale = phone ? 0.42 : Math.min(1.25, width / 1300)
  const at = (moment: number, share: number) => {
    const depth = y(moment)
    const left = cutBase(depth)
    return `translate(${left + (width - left) * share} ${depth}) scale(${scale})`
  }
  return (
    <>
      <g transform={at(startOf('2022-09'), 0.52)}>
        <Ammonite />
      </g>
      <g transform={at(startOf('2022-04'), 0.5)}>
        <Fern />
      </g>
      <g transform={at(startOf('2021-08'), 0.5)}>
        <Fish />
      </g>
      <g transform={at(startOf('2021-03'), 0.6)}>
        <Ammonite />
      </g>
      {YEARS.map((moment) => (
        <text
          key={moment}
          x={cutBase(y(moment)) + (phone ? 14 : 40)}
          y={y(moment) - (phone ? 10 : 18)}
          fontSize={phone ? 30 : 76}
          fill={INK}
          className="font-display"
        >
          {yearOf(moment)}
        </text>
      ))}
    </>
  )
})

function Ammonite() {
  const spiral: Point[] = Array.from({ length: 130 }, (_, i) => {
    const turn = (i / 129) * Math.PI * 5.4
    const r = 6 + 74 * (i / 129) ** 1.25
    return [Math.cos(turn) * r, Math.sin(turn) * r]
  })
  const ribs = Array.from({ length: 24 }, (_, i) => {
    const angle = (i / 24) * Math.PI * 2
    return [0.72, 0.96].map(
      (r): Point => [
        Math.cos(angle + r * 0.25) * r * 78,
        Math.sin(angle + r * 0.25) * r * 78,
      ],
    )
  })
  return (
    <>
      <path d={area(arc(0, 0, 82, 80, 0, 360))} fill={STONE} />
      <path
        d={
          stroke(spiral, 4.5) +
          ribs.map((rib) => stroke(trace(rib), 3)).join('')
        }
        fill={INK}
      />
    </>
  )
}

function Fern() {
  const leaves = Array.from({ length: 11 }, (_, i) => i)
  return (
    <>
      <path
        d={stroke(
          trace([
            [-10, 120],
            [4, 40],
            [0, -40],
            [14, -120],
          ]),
          5,
        )}
        fill={INK}
      />
      {leaves.map((i) => {
        const y = 92 - i * 19
        const long = 62 - i * 4.6
        return [-1, 1].map((side) => {
          const leaf: Point[] = [
            [2, y],
            [side * long * 0.5, y - 20],
            [side * long, y - 26],
            [side * long * 0.62, y - 7],
          ]
          return (
            <Fragment key={side}>
              <path d={area(leaf)} fill={STONE} />
              <path
                d={stroke(trace(leaf, { closed: true, step: 6 }), 3, {
                  closed: true,
                })}
                fill={INK}
                fillRule="evenodd"
              />
            </Fragment>
          )
        })
      })}
    </>
  )
}

function Fish() {
  const body: Point[] = [
    ...arc(0, 0, 100, 44, 200, 340),
    [140, -40],
    [128, 0],
    [142, 40],
    ...arc(0, 0, 100, 44, 20, 160),
  ]
  return (
    <>
      <path d={area(body)} fill={STONE} />
      <path
        d={
          stroke(trace(body, { closed: true }), 4.5, { closed: true }) +
          stroke(trace(arc(-74, -8, 7, 7, 0, 340), { step: 4 }), 3)
        }
        fill={INK}
        fillRule="evenodd"
      />
      <path
        d={
          stroke(
            trace([
              [-48, 0],
              [126, 0],
            ]),
            4,
          ) +
          [-34, -14, 6, 26, 46, 66, 84]
            .map((x, i) =>
              stroke(
                trace([
                  [x + 8, -30 + i * 2.6],
                  [x, 0],
                  [x + 8, 30 - i * 2.6],
                ]),
                3,
              ),
            )
            .join('')
        }
        fill={INK}
      />
    </>
  )
}
