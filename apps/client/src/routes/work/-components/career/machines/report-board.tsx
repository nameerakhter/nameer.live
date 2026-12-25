import { Line, Shade, Shape } from '../drawn'
import { box } from '../ink'

import { PAINT } from './palette'

const DRAWERS = [PAINT.coral, PAINT.yellow, PAINT.sky, PAINT.pink]
const BARS = [48, 82, 62, 104]

export function ReportBoard() {
  return (
    <>
      <Shape points={box(18, 34, 104, 180)} fill={PAINT.berry} width={5} />
      {DRAWERS.map((color, i) => {
        const y = 42 + i * 42
        return (
          <g
            key={color}
            className="m-drawer"
            style={{ animationDelay: `${i * 1.2}s` }}
          >
            <Shape
              points={[
                [38, y - 6],
                [60, y - 12],
                [84, y - 6],
                [84, y + 6],
                [38, y + 6],
              ]}
              fill={PAINT.paper}
              width={2.5}
            />
            <Shape points={box(26, y, 88, 34)} fill={color} />
            <Shade points={box(98, y + 3, 14, 29)} />
            <Shape
              points={box(56, y + 12, 28, 9)}
              fill={PAINT.cream}
              width={3}
            />
          </g>
        )
      })}
      <Line
        points={[
          [122, 176],
          [146, 176],
          [146, 120],
          [166, 120],
        ]}
        width={8}
      />
      <Shape points={box(164, 20, 220, 170)} fill={PAINT.cream} width={5} />
      <Shape points={box(190, 190, 14, 24)} fill={PAINT.wood} />
      <Shape points={box(344, 190, 14, 24)} fill={PAINT.wood} />
      <Line
        points={[
          [180, 170],
          [370, 170],
        ]}
      />
      {BARS.map((height, i) => (
        <g
          key={height}
          className="m-bar"
          style={{
            transformOrigin: '0 170px',
            animationDelay: `${i * -0.7}s`,
          }}
        >
          <Shape
            points={box(192 + i * 44, 170 - height, 30, height)}
            fill={DRAWERS[i]}
          />
        </g>
      ))}
      <Line
        points={[
          [188, 92],
          [226, 76],
          [262, 84],
          [306, 52],
          [366, 38],
        ]}
        width={5}
        color={PAINT.berry}
      />
    </>
  )
}
