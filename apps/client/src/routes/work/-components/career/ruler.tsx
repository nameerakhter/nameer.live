import { memo } from 'react'

import { type Post, START, endOfPost } from './career-data'
import { INK, area, box, stroke, trace } from './ink'
import type { Mountain } from './mountain'
import { monthName, startOf, yearOf } from './time'

type RulerProps = {
  mountain: Mountain
  posts: readonly Post[]
}

export const Ruler = memo(function Ruler({ mountain, posts }: RulerProps) {
  const { now, month, height, ruler, phone, y } = mountain
  const months = Array.from(
    { length: Math.ceil(now) - START },
    (_, i) => START + i,
  )
  const scale = phone ? 6 : 13
  const lanes = phone ? 5 : 11
  const edge = ruler - (phone ? 2 : 6)
  return (
    <>
      <rect x={0} y={0} width={edge} height={height} fill="#fff3d6" />
      <path
        d={stroke(
          trace(
            [
              [edge, 0],
              [edge, height],
            ],
            { step: 30 },
          ),
          phone ? 2.6 : 4,
        )}
        fill={INK}
      />
      {months.map((moment) => {
        const top = Math.max(0, y(moment + 1))
        const bottom = y(moment)
        const first = moment % 12 === 0
        const middle = (top + bottom) / 2
        return (
          <g key={moment}>
            <rect
              x={0}
              y={top}
              width={scale}
              height={bottom - top}
              fill={moment % 2 ? '#fffaf0' : INK}
            />
            <path
              d={stroke(
                [
                  [0, bottom],
                  [edge / 2, bottom + 0.4],
                  [first ? edge : phone ? 14 : 34, bottom],
                ],
                first ? 3.6 : 2.2,
              )}
              fill={INK}
            />
            {!phone &&
              [0.25, 0.5, 0.75].map((part) => (
                <rect
                  key={part}
                  x={scale}
                  y={bottom - part * month}
                  width={part === 0.5 ? 11 : 6}
                  height={bottom - part * month > 0 ? 1.4 : 0}
                  fill={INK}
                />
              ))}
            {(!phone || moment % 3 === 0) && (
              <text
                x={phone ? 9 : 34}
                y={middle + 4}
                fontSize={phone ? 13 : 14}
                fontWeight={500}
                fill={INK}
              >
                {monthName(moment)}
              </text>
            )}
          </g>
        )
      })}
      <rect
        x={0}
        y={0}
        width={scale}
        height={height}
        fill="none"
        stroke={INK}
        strokeWidth={2}
      />
      {posts.map((post) => {
        const inner = post.id === 'plutos' || post.id === 'roorkee'
        const x = edge - lanes * (inner ? 1 : 2) - (inner ? 0 : 1)
        const top = y(endOfPost(post, now))
        const bar = box(x, top, lanes - 1, y(startOf(post.start)) - top)
        return (
          <g key={post.id}>
            <path d={area(bar)} fill={post.rock} />
            <path
              d={stroke(
                trace(bar, { closed: true, shake: 0.5, step: 24 }),
                phone ? 1.6 : 2.4,
                {
                  closed: true,
                },
              )}
              fill={INK}
              fillRule="evenodd"
            />
          </g>
        )
      })}
      {months
        .filter((moment) => moment % 12 === 0 || moment === START)
        .map((moment) => (
          <text
            key={moment}
            x={phone ? 8 : 16}
            y={y(moment) - (phone ? 6 : 8)}
            fontSize={phone ? 14 : 25}
            fill={INK}
            stroke="#fff3d6"
            strokeWidth={phone ? 4 : 6}
            strokeLinejoin="round"
            paintOrder="stroke"
            className="font-display"
          >
            {yearOf(moment)}
          </text>
        ))}
    </>
  )
})
