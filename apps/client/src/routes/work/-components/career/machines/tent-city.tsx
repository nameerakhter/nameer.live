import { Line, Shade, Shape } from '../drawn'
import { box, oval } from '../ink'

import { PAINT } from './palette'

export function TentCity() {
  return (
    <>
      <Shape
        points={[
          [0, 96],
          [60, 58],
          [118, 84],
          [180, 48],
          [246, 82],
          [320, 40],
          [400, 88],
          [400, 130],
          [0, 130],
        ]}
        fill={PAINT.lavender}
      />
      <Shape points={box(0, 118, 400, 34)} fill={PAINT.yellow} />
      {[
        [30, PAINT.coral],
        [96, PAINT.cream],
        [246, PAINT.pink],
        [318, PAINT.cream],
      ].map(([x, color], i) => (
        <Tent key={i} x={Number(x)} color={String(color)} delay={i * 0.3} />
      ))}
      <Shape points={box(0, 150, 400, 66)} fill={PAINT.sky} />
      {[0, 1].map((i) => (
        <g
          key={i}
          className="m-flow"
          style={{ animationDelay: `${i * -1.4}s` }}
        >
          {[20, 120, 230, 330].map((x) => (
            <Line
              key={x}
              points={[
                [x + i * 40, 178 + i * 22],
                [x + 16 + i * 40, 174 + i * 22],
                [x + 34 + i * 40, 179 + i * 22],
              ]}
              width={3}
            />
          ))}
        </g>
      ))}
      {[0, 1, 2, 3, 4].map((i) => (
        <Shape
          key={i}
          points={oval(188 + i * 11, 160 + i * 13, 34 + i * 4, 8)}
          fill={PAINT.teal}
          width={3}
        />
      ))}
      <Shape
        points={[
          [172, 148],
          [196, 148],
          [262, 216],
          [216, 216],
        ]}
        fill={PAINT.wood}
      />
      {[160, 172, 185, 199].map((y, i) => (
        <Line
          key={y}
          points={[
            [180 + i * 11, y],
            [206 + i * 13, y],
          ]}
          width={2.5}
        />
      ))}
      <g className="m-pilgrims">
        {[
          [184, 158, PAINT.cream],
          [204, 178, PAINT.coral],
          [230, 200, PAINT.paper],
        ].map(([x, y, color]) => (
          <g key={x}>
            <Shape
              points={[
                [Number(x) - 7, Number(y)],
                [Number(x) - 4, Number(y) - 18],
                [Number(x) + 5, Number(y) - 18],
                [Number(x) + 8, Number(y)],
              ]}
              fill={String(color)}
              width={2.5}
            />
            <Shape
              points={oval(Number(x), Number(y) - 23, 5)}
              fill={PAINT.wood}
              width={2.5}
            />
          </g>
        ))}
      </g>
    </>
  )
}

type TentProps = { x: number; color: string; delay: number }

function Tent({ x, color, delay }: TentProps) {
  return (
    <>
      <Line
        points={[
          [x + 28, 96],
          [x + 28, 66],
        ]}
        width={3}
      />
      <g
        className="m-flag"
        style={{
          transformOrigin: `${x + 28}px 70px`,
          animationDelay: `${delay}s`,
        }}
      >
        <Shape
          points={[
            [x + 28, 64],
            [x + 50, 70],
            [x + 28, 78],
          ]}
          fill={PAINT.coral}
          width={2.5}
        />
      </g>
      <Shape
        points={[
          [x, 140],
          [x + 28, 92],
          [x + 56, 140],
        ]}
        fill={color}
      />
      <Shade
        points={[
          [x + 28, 94],
          [x + 54, 139],
          [x + 36, 139],
        ]}
      />
      <Shape
        points={[
          [x + 20, 140],
          [x + 28, 116],
          [x + 36, 140],
        ]}
        fill={PAINT.deep}
        width={2.5}
      />
    </>
  )
}
