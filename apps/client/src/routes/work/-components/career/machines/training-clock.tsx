import { Line, Shade, Shape } from '../drawn'
import { arc, box, oval } from '../ink'

import { Gear } from './gear'
import { PAINT } from './palette'

export function TrainingClock() {
  return (
    <>
      <Shape points={box(96, 176, 208, 38)} fill={PAINT.purple} width={5} />
      <Shade points={box(276, 180, 26, 32)} />
      {['5', '0', '0', '0', '0'].map((digit, i) => (
        <g key={i}>
          <Shape
            points={box(118 + i * 33, 182, 28, 28)}
            fill={PAINT.paper}
            width={3}
          />
          <text
            x={132 + i * 33}
            y={204}
            fontSize={23}
            textAnchor="middle"
            className="font-display"
          >
            {digit}
          </text>
        </g>
      ))}
      <text
        x={287}
        y={205}
        fontSize={26}
        textAnchor="middle"
        className="font-display"
        fill={PAINT.cream}
      >
        +
      </text>
      <Shape points={oval(200, 94, 88)} fill={PAINT.yellow} width={6} />
      <Shade
        points={[
          ...arc(200, 94, 87, 87, -20, 110),
          ...arc(200, 94, 72, 72, 110, -20),
        ]}
      />
      <Shape points={oval(200, 94, 70)} fill={PAINT.paper} />
      {Array.from({ length: 12 }, (_, i) => (
        <g key={i} transform={`rotate(${i * 30} 200 94)`}>
          <Line
            points={[
              [200, 30],
              [200, i % 3 ? 38 : 45],
            ]}
            width={i % 3 ? 3 : 5}
          />
        </g>
      ))}
      <g className="m-hour" style={{ transformOrigin: '200px 94px' }}>
        <Shape
          points={[
            [194, 98],
            [197, 56],
            [203, 56],
            [206, 98],
          ]}
          fill={PAINT.coral}
          width={3}
        />
      </g>
      <g className="m-spin" style={{ transformOrigin: '200px 94px' }}>
        <Shape
          points={[
            [196, 104],
            [198, 36],
            [202, 36],
            [204, 104],
          ]}
          fill={PAINT.purple}
          width={3}
        />
      </g>
      <Shape points={oval(200, 94, 7)} fill={PAINT.yellow} width={3} />
      <g className="m-spin m-back" style={{ transformOrigin: '56px 142px' }}>
        <Gear x={56} y={142} r={36} color={PAINT.coral} />
      </g>
      <g className="m-spin" style={{ transformOrigin: '344px 142px' }}>
        <Gear x={344} y={142} r={36} color={PAINT.teal} />
      </g>
      <Shape points={box(44, 184, 24, 30)} fill={PAINT.wood} />
      <Shape points={box(332, 184, 24, 30)} fill={PAINT.wood} />
    </>
  )
}
