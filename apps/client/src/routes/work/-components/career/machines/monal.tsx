import { Line, Shape } from '../drawn'
import { box, oval } from '../ink'

import { PAINT } from './palette'

export function Monal() {
  return (
    <>
      <Shape points={box(28, 186, 150, 28)} fill={PAINT.berry} />
      <Shape points={box(42, 162, 126, 24)} fill={PAINT.yellow} />
      <Shape points={box(34, 140, 132, 22)} fill={PAINT.purple} />
      <Line
        points={[
          [150, 190],
          [150, 212],
        ]}
      />
      <Line
        points={[
          [60, 164],
          [60, 184],
        ]}
      />
      <g className="m-sway" style={{ transformOrigin: '96px 136px' }}>
        <Shape
          points={[
            [70, 100],
            [22, 108],
            [4, 128],
            [30, 132],
            [78, 126],
          ]}
          fill={PAINT.coral}
        />
        <Line
          points={[
            [14, 124],
            [66, 114],
          ]}
          width={3}
        />
        <Shape
          points={[
            [60, 96],
            [84, 74],
            [118, 72],
            [140, 88],
            [138, 116],
            [108, 134],
            [74, 128],
          ]}
          fill="#3d62d8"
          width={5}
        />
        <Shape
          points={[
            [64, 96],
            [96, 82],
            [118, 96],
            [96, 120],
            [70, 118],
          ]}
          fill={PAINT.teal}
        />
        <Line
          points={[
            [74, 104],
            [104, 98],
          ]}
          width={3}
        />
        <Line
          points={[
            [76, 112],
            [100, 108],
          ]}
          width={3}
        />
        <Line
          points={[
            [96, 130],
            [94, 141],
          ]}
          width={4}
        />
        <Line
          points={[
            [112, 130],
            [114, 141],
          ]}
          width={4}
        />
        <g className="m-nod" style={{ transformOrigin: '130px 90px' }}>
          <Shape
            points={[
              [118, 82],
              [130, 48],
              [146, 38],
              [160, 46],
              [158, 62],
              [146, 96],
              [130, 106],
            ]}
            fill={PAINT.coral}
          />
          <Shape
            points={[
              [132, 48],
              [146, 34],
              [162, 40],
              [166, 54],
              [156, 64],
              [138, 62],
            ]}
            fill={PAINT.green}
          />
          <Shape
            points={[
              [164, 46],
              [182, 58],
              [164, 60],
            ]}
            fill={PAINT.yellow}
            width={3}
          />
          <Shape points={oval(153, 48, 5)} fill={PAINT.paper} width={2.5} />
          <Line
            points={[
              [142, 36],
              [132, 16],
            ]}
            width={3}
          />
          <Line
            points={[
              [146, 34],
              [142, 12],
            ]}
            width={3}
          />
          <Line
            points={[
              [150, 34],
              [153, 13],
            ]}
            width={3}
          />
        </g>
      </g>
      <Shape
        points={[
          [262, 214],
          [268, 144],
          [280, 144],
          [286, 214],
        ]}
        fill={PAINT.wood}
      />
      <Shape
        points={[
          [198, 98],
          [274, 126],
          [274, 154],
          [198, 126],
        ]}
        fill={PAINT.paper}
      />
      <Shape
        points={[
          [274, 126],
          [350, 98],
          [350, 126],
          [274, 154],
        ]}
        fill={PAINT.cream}
      />
      {[0, 8, 16].map((y) => (
        <g key={y}>
          <Line
            points={[
              [208, 107 + y],
              [264, 128 + y],
            ]}
            width={2.5}
          />
          <Line
            points={[
              [284, 128 + y],
              [340, 107 + y],
            ]}
            width={2.5}
          />
        </g>
      ))}
      <g className="m-leaf" style={{ transformOrigin: '274px 126px' }}>
        <Shape
          points={[
            [274, 126],
            [340, 78],
            [344, 98],
            [274, 146],
          ]}
          fill={PAINT.paper}
          width={3}
        />
      </g>
      <g className="m-blink">
        <Shape
          points={[
            [214, 14],
            [346, 10],
            [350, 60],
            [236, 64],
            [204, 78],
            [212, 60],
          ]}
          fill={PAINT.lamp}
        />
        <Line
          points={[
            [230, 30],
            [330, 28],
          ]}
        />
        <Line
          points={[
            [230, 46],
            [296, 44],
          ]}
        />
      </g>
    </>
  )
}
