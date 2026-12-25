import { Line, Shade, Shape } from '../drawn'
import { box, oval } from '../ink'

import { PAINT } from './palette'

export function CoinPress() {
  return (
    <>
      <Shape points={box(28, 196, 172, 18)} fill={PAINT.purple} />
      <Shape points={box(40, 46, 18, 150)} fill={PAINT.teal} />
      <Shape points={box(166, 46, 18, 150)} fill={PAINT.teal} />
      <Shade points={box(50, 60, 8, 136)} />
      <Shade points={box(176, 60, 8, 136)} />
      <Shape points={box(28, 34, 168, 28)} fill={PAINT.teal} width={5} />
      <g className="m-stamp">
        <Shape points={box(102, 16, 20, 104)} fill={PAINT.steel} />
        {[28, 70, 82, 94].map((y) => (
          <Line
            key={y}
            points={[
              [102, y + 5],
              [122, y],
            ]}
            width={3}
          />
        ))}
        <Shape points={box(56, 6, 112, 14)} fill={PAINT.yellow} />
        <Shape points={oval(52, 13, 13)} fill={PAINT.coral} />
        <Shape points={oval(172, 13, 13)} fill={PAINT.coral} />
        <Shape points={box(78, 116, 68, 24)} fill={PAINT.yellow} />
        <Shade points={box(78, 131, 68, 9)} />
      </g>
      <Shape points={box(74, 178, 76, 18)} fill={PAINT.steel} />
      <Shape points={box(150, 170, 196, 12)} fill={PAINT.berry} />
      {[166, 218, 270, 322].map((x) => (
        <g
          key={x}
          className="m-spin"
          style={{ transformOrigin: `${x}px 192px` }}
        >
          <Shape points={oval(x, 192, 11)} fill={PAINT.yellow} width={3.5} />
          <Line
            points={[
              [x - 8, 192],
              [x + 8, 192],
            ]}
            width={2.5}
          />
        </g>
      ))}
      <g className="m-belt">
        {[126, 178, 230, 282].map((x) => (
          <Rupee key={x} x={x} y={146} />
        ))}
      </g>
      <Shape
        points={[
          [336, 160],
          [394, 160],
          [388, 200],
          [378, 214],
          [352, 214],
          [342, 200],
        ]}
        fill={PAINT.coral}
        width={5}
      />
      <Shade
        points={[
          [376, 164],
          [392, 164],
          [386, 200],
          [377, 212],
          [366, 212],
        ]}
      />
      <Shape points={box(332, 152, 66, 12)} fill={PAINT.coral} />
      <text x={353} y={198} fontSize={30} className="font-display">
        ₹
      </text>
    </>
  )
}

function Rupee({ x, y }: { x: number; y: number }) {
  return (
    <>
      <Shape points={oval(x, y, 21)} fill={PAINT.lamp} />
      <Shape points={oval(x, y, 15)} fill={PAINT.yellow} width={2} />
      <text
        x={x}
        y={y + 8}
        fontSize={22}
        textAnchor="middle"
        className="font-display"
      >
        ₹
      </text>
    </>
  )
}
