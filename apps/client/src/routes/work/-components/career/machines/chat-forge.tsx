import { Line, Shade, Shape } from '../drawn'
import { arc } from '../ink'

import { PAINT } from './palette'

export function ChatForge() {
  return (
    <>
      <Shape
        points={[
          [10, 214],
          [14, 96],
          [34, 70],
          [38, 8],
          [72, 8],
          [76, 70],
          [98, 96],
          [102, 214],
        ]}
        fill={PAINT.berry}
        width={5}
      />
      <Shade
        points={[
          [70, 12],
          [74, 70],
          [96, 97],
          [100, 212],
          [80, 212],
          [78, 100],
          [62, 72],
        ]}
      />
      <Shape
        points={[...arc(56, 160, 28, 32, 180, 360), [84, 200], [28, 200]]}
        fill={PAINT.deep}
      />
      <g className="m-flame" style={{ transformOrigin: '56px 198px' }}>
        <Shape
          points={[
            [36, 198],
            [40, 166],
            [50, 178],
            [57, 148],
            [66, 174],
            [74, 164],
            [76, 198],
          ]}
          fill={PAINT.coral}
        />
        <Shape
          points={[
            [48, 198],
            [52, 184],
            [58, 172],
            [66, 198],
          ]}
          fill={PAINT.lamp}
          width={2.5}
        />
      </g>
      <Shape
        points={[
          [122, 128],
          [146, 122],
          [262, 122],
          [262, 144],
          [226, 152],
          [218, 186],
          [240, 200],
          [240, 214],
          [150, 214],
          [150, 200],
          [172, 186],
          [166, 152],
        ]}
        fill={PAINT.steel}
        width={5}
      />
      <Shade
        points={[
          [204, 152],
          [226, 152],
          [218, 186],
          [238, 201],
          [238, 212],
          [204, 212],
        ]}
      />
      <Shape
        points={[
          [154, 106],
          [250, 106],
          [246, 122],
          [150, 122],
        ]}
        fill={PAINT.paper}
        width={3.5}
      />
      <Line
        points={[
          [164, 112],
          [236, 112],
        ]}
        width={3}
        color={PAINT.berry}
      />
      <g className="m-hammer" style={{ transformOrigin: '320px 100px' }}>
        <Shape
          points={[
            [214, 74],
            [320, 92],
            [318, 104],
            [212, 86],
          ]}
          fill={PAINT.wood}
        />
        <Shape
          points={[
            [190, 50],
            [222, 54],
            [214, 106],
            [182, 102],
          ]}
          fill={PAINT.purple}
          width={5}
        />
      </g>
      <g className="m-blink">
        <Line
          points={[
            [176, 98],
            [160, 80],
          ]}
          color={PAINT.lamp}
          width={5}
        />
        <Line
          points={[
            [150, 104],
            [130, 98],
          ]}
          color={PAINT.lamp}
          width={5}
        />
        <Line
          points={[
            [250, 100],
            [266, 88],
          ]}
          color={PAINT.lamp}
          width={5}
        />
      </g>
      {[0, 1].map((i) => (
        <g key={i} className="m-rise" style={{ animationDelay: `${i * 1.6}s` }}>
          <Shape
            points={[
              [300, 142],
              [376, 142],
              [376, 184],
              [330, 184],
              [308, 200],
              [312, 184],
              [300, 184],
            ]}
            fill={i ? PAINT.pink : PAINT.yellow}
          />
          <Line
            points={[
              [312, 156],
              [364, 156],
            ]}
            width={3}
          />
          <Line
            points={[
              [312, 169],
              [348, 169],
            ]}
            width={3}
          />
        </g>
      ))}
    </>
  )
}
