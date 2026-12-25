import { Line, Shade, Shape } from '../drawn'
import { arc, box, oval } from '../ink'

import { PAINT } from './palette'

const WAVE = Array.from({ length: 65 }, (_, i) => {
  const beat = i % 16
  const jump = beat > 5 && beat < 11 ? (beat % 2 ? -26 : 22) : 0
  return [i * 6, 110 + jump + (i % 2 ? 3 : -3)] as const
})

export function BearingRig() {
  return (
    <>
      <Shape
        points={[
          [44, 214],
          [62, 176],
          [166, 176],
          [184, 214],
        ]}
        fill={PAINT.purple}
        width={5}
      />
      <Shape points={oval(114, 106, 98)} fill={PAINT.yellow} width={6} />
      <Shade
        points={[
          ...arc(114, 106, 97, 97, -30, 120),
          ...arc(114, 106, 78, 78, 120, -30),
        ]}
      />
      <Shape points={oval(114, 106, 76)} fill={PAINT.deep} width={5} />
      <g className="m-spin" style={{ transformOrigin: '114px 106px' }}>
        {Array.from({ length: 9 }, (_, i) => {
          const angle = (i / 9) * Math.PI * 2
          return (
            <Shape
              key={i}
              points={oval(
                114 + Math.cos(angle) * 59,
                106 + Math.sin(angle) * 59,
                15.5,
              )}
              fill={i ? PAINT.steel : PAINT.red}
              width={3.5}
            />
          )
        })}
        <Line
          points={[
            [166, 98],
            [172, 105],
            [168, 111],
            [177, 117],
          ]}
          width={3}
        />
        <Shape points={oval(114, 106, 42)} fill={PAINT.coral} width={5} />
        <Shape points={oval(114, 106, 23)} fill={PAINT.deep} />
        <Shape points={box(109, 78, 10, 12)} fill={PAINT.deep} width={2.5} />
      </g>
      <Shape points={box(236, 28, 154, 164)} fill={PAINT.paper} width={5} />
      <svg x={239} y={31} width={148} height={158} viewBox="239 31 148 158">
        {[56, 83, 110, 137, 164].map((y) => (
          <Line
            key={y}
            points={[
              [238, y],
              [388, y],
            ]}
            width={1.2}
          />
        ))}
        <g transform="translate(236 0)">
          <g className="m-wave">
            <Line points={WAVE} width={4} color={PAINT.red} />
          </g>
        </g>
      </svg>
      <Shape points={box(250, 192, 16, 22)} fill={PAINT.wood} />
      <Shape points={box(360, 192, 16, 22)} fill={PAINT.wood} />
      <Line
        points={[
          [198, 58],
          [220, 40],
          [236, 44],
        ]}
        width={4}
      />
    </>
  )
}

export function VirtualLab() {
  return (
    <>
      <Shape points={box(6, 174, 388, 16)} fill={PAINT.wood} width={5} />
      <Shape points={box(28, 190, 16, 24)} fill={PAINT.wood} />
      <Shape points={box(356, 190, 16, 24)} fill={PAINT.wood} />
      <Shape points={box(96, 12, 210, 138)} fill={PAINT.purple} width={5} />
      <Shape points={box(108, 24, 186, 110)} fill={PAINT.sky} />
      <Shape
        points={[
          [184, 150],
          [218, 150],
          [228, 174],
          [174, 174],
        ]}
        fill={PAINT.purple}
      />
      <Shape points={box(166, 40, 20, 34)} fill={PAINT.paper} width={3} />
      <Shape
        points={[
          [166, 72],
          [186, 72],
          [214, 122],
          [138, 122],
        ]}
        fill={PAINT.paper}
      />
      <Shape
        points={[
          [154, 96],
          [198, 96],
          [212, 121],
          [140, 121],
        ]}
        fill={PAINT.coral}
        width={3}
      />
      {[0, 1, 2].map((i) => (
        <g
          key={i}
          className="m-bubble"
          style={{ animationDelay: `${i * 0.7}s` }}
        >
          <Shape
            points={oval(168 + i * 9, 108, 5)}
            fill={PAINT.lamp}
            width={2.5}
          />
        </g>
      ))}
      <Shape points={box(230, 40, 50, 50)} fill={PAINT.cream} width={3} />
      <Line
        points={[
          [236, 80],
          [248, 66],
          [258, 72],
          [274, 50],
        ]}
        width={3.5}
        color={PAINT.berry}
      />
      <Shape points={box(230, 102, 50, 9)} fill={PAINT.paper} width={2.5} />
      <g className="m-slide">
        <Shape points={oval(240, 106, 8)} fill={PAINT.yellow} width={3} />
      </g>
      <Line
        points={[
          [36, 174],
          [36, 82],
        ]}
        width={5}
      />
      <Line
        points={[
          [20, 110],
          [66, 110],
        ]}
        width={4}
      />
      <Shape points={oval(68, 110, 10, 5)} fill={PAINT.steel} width={3} />
      <Shape points={box(20, 166, 34, 9)} fill={PAINT.steel} width={3} />
      <Shape points={box(326, 154, 54, 20)} fill={PAINT.steel} width={3.5} />
      {[334, 348, 362].map((x) => (
        <Shape
          key={x}
          points={oval(x + 4, 158, 5, 3)}
          fill={PAINT.deep}
          width={2.5}
        />
      ))}
    </>
  )
}

export function StretchFrame() {
  return (
    <>
      <Shape points={box(14, 196, 260, 18)} fill={PAINT.wood} />
      <g className="m-stretch" style={{ transformOrigin: '22px 0' }}>
        <Shape points={box(22, 20, 236, 176)} fill={PAINT.paper} width={5} />
        <Shape points={box(22, 20, 236, 26)} fill={PAINT.sky} />
        <Shape points={box(38, 60, 130, 24)} fill={PAINT.cream} width={3} />
        <Shape points={box(38, 94, 130, 24)} fill={PAINT.cream} width={3} />
        <Shape points={box(38, 128, 60, 24)} fill={PAINT.cream} width={3} />
        <Shape points={box(108, 128, 60, 24)} fill={PAINT.cream} width={3} />
        <Shape points={box(38, 164, 130, 22)} fill={PAINT.yellow} width={3} />
        <Shape points={box(184, 60, 60, 126)} fill={PAINT.lavender} width={3} />
        {[72, 106].map((y) => (
          <Line
            key={y}
            points={[
              [46, y],
              [116, y],
            ]}
            width={3}
          />
        ))}
      </g>
      <Line points={arc(334, 116, 28, 40, 180, 360)} width={15} />
      <Line
        points={arc(334, 116, 28, 40, 184, 356)}
        width={7}
        color={PAINT.steel}
      />
      <Shape points={box(290, 114, 88, 78)} fill={PAINT.yellow} width={5} />
      <Shade points={box(354, 117, 22, 73)} />
      <Shape points={oval(334, 144, 9)} fill={PAINT.deep} width={3} />
      <Shape
        points={[
          [330, 150],
          [338, 150],
          [342, 172],
          [326, 172],
        ]}
        fill={PAINT.deep}
        width={3}
      />
      <Shape points={box(284, 192, 100, 22)} fill={PAINT.purple} />
    </>
  )
}
