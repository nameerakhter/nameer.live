import { Line, Shade, Shape } from '../drawn'
import { arc, box, oval } from '../ink'

import { Gear } from './gear'
import { PAINT } from './palette'

const PHONES = [0, 1, 2, 3, 4, 5]
const TICKETS = [PAINT.pink, PAINT.sky, PAINT.yellow]

export function BookingBell() {
  return (
    <>
      <Shape points={box(18, 26, 14, 188)} fill={PAINT.wood} />
      <Shape points={box(142, 26, 14, 188)} fill={PAINT.wood} />
      <Shade points={box(26, 40, 6, 174)} />
      <Shade points={box(150, 40, 6, 174)} />
      <Shape
        points={[
          [2, 26],
          [87, 2],
          [172, 26],
          [172, 40],
          [2, 40],
        ]}
        fill={PAINT.berry}
      />
      <g className="m-swing" style={{ transformOrigin: '87px 44px' }}>
        <Line
          points={[
            [87, 42],
            [87, 66],
          ]}
          width={6}
        />
        <Shape points={oval(87, 146, 9, 9)} fill={PAINT.berry} />
        <Shape
          points={[
            [74, 66],
            [100, 66],
            [112, 84],
            [116, 116],
            [130, 138],
            [44, 138],
            [58, 116],
            [62, 84],
          ]}
          fill={PAINT.yellow}
          width={5}
        />
        <Shade
          points={[
            [94, 70],
            [104, 72],
            [112, 86],
            [116, 116],
            [129, 136],
            [100, 136],
          ]}
        />
        <Line
          points={[
            [58, 118],
            [116, 118],
          ]}
        />
        <Line
          points={[
            [87, 154],
            [84, 178],
            [89, 206],
          ]}
          width={4}
          color={PAINT.red}
        />
      </g>
      {[-1, 1].map((side) => (
        <g key={side} className="m-blink">
          <Line
            points={arc(
              87,
              108,
              58,
              48,
              side < 0 ? 152 : -28,
              side < 0 ? 208 : 28,
            )}
            width={4}
          />
        </g>
      ))}
      <Shape points={box(192, 28, 196, 176)} fill={PAINT.lavender} />
      <Shade points={box(192, 190, 196, 14)} />
      <Shape points={box(212, 204, 14, 12)} fill={PAINT.wood} />
      <Shape points={box(354, 204, 14, 12)} fill={PAINT.wood} />
      {PHONES.map((i) => {
        const x = 208 + (i % 3) * 60
        const y = 40 + Math.floor(i / 3) * 78
        return (
          <g key={i}>
            <Shape points={box(x, y, 42, 66)} fill={PAINT.deep} />
            <g className="m-light" style={{ animationDelay: `${i * 0.1}s` }}>
              <Shape
                points={box(x + 5, y + 7, 32, 50)}
                fill={PAINT.lamp}
                width={2}
              />
              <Shape
                points={oval(x + 21, y + 24, 7)}
                fill={PAINT.coral}
                width={2.5}
              />
              <Line
                points={[
                  [x + 10, y + 42],
                  [x + 32, y + 42],
                ]}
                width={3}
              />
              <Line
                points={[
                  [x + 10, y + 49],
                  [x + 24, y + 49],
                ]}
                width={3}
              />
            </g>
          </g>
        )
      })}
    </>
  )
}

export function FareDesk() {
  return (
    <>
      {TICKETS.map((color, i) => {
        const x = 44 + i * 62
        return (
          <g key={color}>
            <g className="m-drop" style={{ animationDelay: `${i * 0.8}s` }}>
              <Shape
                points={box(x + 10, 6, 28, 18)}
                fill={PAINT.paper}
                width={3}
              />
              <Line
                points={[
                  [x + 15, 15],
                  [x + 32, 15],
                ]}
                width={2.5}
              />
            </g>
            <Shape
              points={[
                [x - 2, 28],
                [x + 50, 28],
                [x + 36, 62],
                [x + 36, 90],
                [x + 12, 90],
                [x + 12, 62],
              ]}
              fill={color}
            />
            <Shade
              points={[
                [x + 34, 30],
                [x + 48, 30],
                [x + 35, 62],
                [x + 35, 90],
                [x + 26, 90],
                [x + 26, 62],
              ]}
            />
          </g>
        )
      })}
      <g className="m-print">
        <Shape points={box(258, 104, 92, 78)} fill={PAINT.paper} />
        <text x={274} y={146} fontSize={34} className="font-display">
          ₹
        </text>
        {[122, 138, 154].map((y) => (
          <Line
            key={y}
            points={[
              [302, y],
              [338, y - 1],
            ]}
            width={3.5}
          />
        ))}
        <Line
          points={[
            [272, 170],
            [338, 169],
          ]}
          width={3.5}
        />
      </g>
      <Shape points={box(28, 88, 214, 112)} fill={PAINT.teal} width={5} />
      <Shade points={box(212, 92, 28, 106)} />
      <Shape points={box(40, 200, 22, 14)} fill={PAINT.wood} />
      <Shape points={box(206, 200, 22, 14)} fill={PAINT.wood} />
      <Shape points={oval(82, 144, 36)} fill={PAINT.cream} />
      <g className="m-spin" style={{ transformOrigin: '82px 144px' }}>
        <Gear x={82} y={144} r={24} color={PAINT.yellow} />
      </g>
      <Shape points={oval(160, 144, 36)} fill={PAINT.cream} />
      <g className="m-spin m-back" style={{ transformOrigin: '160px 144px' }}>
        <Gear x={160} y={144} r={24} color={PAINT.coral} />
      </g>
      <Shape points={box(238, 112, 26, 62)} fill={PAINT.purple} />
      <Shape points={box(236, 104, 16, 78)} fill={PAINT.purple} />
      <Shape points={box(278, 198, 88, 16)} fill={PAINT.wood} />
      <Line
        points={[
          [268, 198],
          [376, 198],
        ]}
        width={5}
      />
    </>
  )
}

export function AppCrane() {
  return (
    <>
      <Shape points={box(10, 156, 112, 58)} fill={PAINT.lavender} />
      <Shade points={box(90, 158, 30, 54)} />
      <Line
        points={[
          [30, 158],
          [40, 176],
          [32, 190],
          [46, 212],
        ]}
      />
      <Line
        points={[
          [84, 158],
          [78, 170],
          [88, 182],
        ]}
      />
      <Shape points={box(288, 130, 104, 84)} fill={PAINT.teal} />
      <Shade points={box(364, 132, 26, 80)} />
      <g className="m-spin" style={{ transformOrigin: '328px 172px' }}>
        {[0, 60, 120].map((turn) => (
          <g key={turn} transform={`rotate(${turn} 328 172)`}>
            <Line
              points={arc(328, 172, 27, 10, 0, 360)}
              width={3}
              color={PAINT.cream}
            />
          </g>
        ))}
      </g>
      <Shape points={oval(328, 172, 5)} fill={PAINT.cream} width={2} />
      <Shape points={box(196, 30, 16, 184)} fill={PAINT.yellow} />
      <Shade points={box(205, 40, 7, 172)} />
      {[60, 96, 132, 168].map((y) => (
        <Line
          key={y}
          points={[
            [196, y],
            [212, y + 26],
          ]}
          width={3}
        />
      ))}
      <Shape points={box(176, 200, 56, 14)} fill={PAINT.wood} />
      <g className="m-slew" style={{ transformOrigin: '204px 30px' }}>
        <Shape
          points={[
            [92, 22],
            [350, 22],
            [350, 36],
            [92, 36],
          ]}
          fill={PAINT.yellow}
        />
        <Shape points={box(330, 34, 28, 26)} fill={PAINT.berry} />
      </g>
      <Shape
        points={[
          [190, 22],
          [204, 2],
          [218, 22],
        ]}
        fill={PAINT.coral}
      />
      <g className="m-carry">
        <Line
          points={[
            [128, 34],
            [128, 70],
          ]}
          width={4}
        />
        <Shape points={box(102, 68, 54, 88)} fill={PAINT.deep} width={5} />
        <Shape points={box(109, 78, 40, 64)} fill={PAINT.sky} width={2.5} />
        <Shape points={box(114, 84, 30, 16)} fill={PAINT.paper} width={2} />
        <Shape points={box(114, 106, 30, 12)} fill={PAINT.yellow} width={2} />
        <Shape points={box(114, 124, 30, 12)} fill={PAINT.paper} width={2} />
      </g>
    </>
  )
}
