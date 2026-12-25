import { Line, Shade, Shape } from '../drawn'
import { arc, box, oval } from '../ink'

import { PAINT } from './palette'

const DOTS = [
  [48, 158],
  [66, 136],
  [88, 146],
  [104, 116],
  [128, 124],
  [146, 92],
  [168, 100],
  [188, 66],
  [212, 74],
  [226, 44],
] as const

export function FitBoard() {
  return (
    <>
      <Shape points={box(18, 14, 236, 176)} fill={PAINT.cream} width={5} />
      <Shape points={box(44, 190, 14, 24)} fill={PAINT.wood} />
      <Shape points={box(214, 190, 14, 24)} fill={PAINT.wood} />
      <Line
        points={[
          [36, 28],
          [36, 174],
          [240, 174],
        ]}
      />
      {DOTS.map(([x, y], i) => (
        <Shape
          key={x}
          points={oval(x, y, 7)}
          fill={i % 2 ? PAINT.coral : PAINT.teal}
          width={3}
        />
      ))}
      <g className="m-fit" style={{ transformOrigin: '138px 104px' }}>
        <Line
          points={[
            [42, 168],
            [236, 40],
          ]}
          width={6}
          color={PAINT.berry}
        />
      </g>
      <Shape points={box(318, 124, 18, 90)} fill={PAINT.wood} />
      <g className="m-turn" style={{ transformOrigin: '327px 112px' }}>
        <Shape points={oval(327, 112, 50)} fill={PAINT.yellow} width={5} />
        <Shape points={oval(327, 112, 34)} fill={PAINT.deep} />
        {[0, 60, 120].map((turn) => (
          <g key={turn} transform={`rotate(${turn} 327 112)`}>
            <Shape
              points={box(292, 108, 70, 8)}
              fill={PAINT.yellow}
              width={3}
            />
          </g>
        ))}
        <Shape points={oval(327, 68, 9)} fill={PAINT.coral} width={3} />
      </g>
      <Line
        points={[
          [254, 60],
          [298, 76],
        ]}
        width={4}
      />
      <Line
        points={[
          [254, 160],
          [300, 152],
        ]}
        width={4}
      />
    </>
  )
}

export function DogShelter() {
  return (
    <>
      <g className="m-rain">
        {Array.from({ length: 34 }, (_, i) => {
          const x = (i * 61) % 400
          const y = ((i * 97) % 240) - 30
          return (
            <Line
              key={i}
              points={[
                [x + 8, y],
                [x, y + 26],
              ]}
              width={3}
              color={PAINT.sky}
            />
          )
        })}
      </g>
      <Shape points={box(40, 74, 164, 140)} fill={PAINT.berry} />
      <Shape points={box(28, 74, 14, 140)} fill={PAINT.wood} />
      <Shape points={box(202, 74, 14, 140)} fill={PAINT.wood} />
      <Shape
        points={[
          [6, 82],
          [44, 34],
          [206, 34],
          [240, 82],
        ]}
        fill={PAINT.teal}
        width={5}
      />
      {[76, 110, 144, 178].map((x) => (
        <Line
          key={x}
          points={[
            [x, 38],
            [x - 12 + (x - 76) * 0.16, 80],
          ]}
          width={3}
        />
      ))}
      <g className="m-tail" style={{ transformOrigin: '86px 200px' }}>
        <Line
          points={[
            [88, 204],
            [68, 196],
            [64, 178],
          ]}
          width={9}
        />
        <Line
          points={[
            [88, 204],
            [68, 196],
            [65, 180],
          ]}
          width={4}
          color={PAINT.fur}
        />
      </g>
      <Shape
        points={[
          [84, 214],
          [86, 186],
          [104, 160],
          [122, 142],
          [142, 146],
          [146, 172],
          [144, 214],
          [128, 214],
          [124, 192],
          [116, 214],
        ]}
        fill={PAINT.fur}
        width={4.5}
      />
      <Shape
        points={[
          [114, 126],
          [120, 104],
          [130, 118],
          [144, 116],
          [172, 134],
          [168, 144],
          [146, 150],
          [124, 146],
        ]}
        fill={PAINT.fur}
        width={4.5}
      />
      <Shape
        points={[
          [116, 120],
          [119, 100],
          [130, 118],
        ]}
        fill={PAINT.berry}
        width={3}
      />
      <Shape points={oval(143, 128, 3)} fill={PAINT.deep} width={2} />
      <Shape points={oval(171, 136, 4)} fill={PAINT.deep} width={2} />
      <Shade
        points={[
          [130, 150],
          [144, 150],
          [143, 212],
          [130, 212],
        ]}
      />
      <Shape points={box(286, 78, 78, 136)} fill={PAINT.deep} width={5} />
      <Shape points={box(295, 92, 60, 104)} fill={PAINT.paper} width={3} />
      <Shape points={box(301, 99, 48, 48)} fill={PAINT.sky} width={2.5} />
      <Shape
        points={[
          [312, 143],
          [314, 128],
          [326, 112],
          [334, 118],
          [334, 143],
        ]}
        fill={PAINT.fur}
        width={2.5}
      />
      <Shape points={box(301, 156, 48, 14)} fill={PAINT.yellow} width={2.5} />
      <Line
        points={[
          [304, 182],
          [344, 182],
        ]}
        width={3}
      />
      <g className="m-blink">
        <Line
          points={arc(325, 74, 28, 28, 215, 325)}
          width={5}
          color={PAINT.lamp}
        />
        <Line
          points={arc(325, 74, 46, 46, 218, 322)}
          width={5}
          color={PAINT.lamp}
        />
      </g>
    </>
  )
}
