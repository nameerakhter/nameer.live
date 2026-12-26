import { Line, Shade, Shape } from './drawn'
import { arc, box, oval } from './ink'
import { PAINT } from './machines/palette'
import { CAMP_STARTS, type Mountain } from './mountain'
import { startOf } from './time'

type CampsProps = {
  mountain: Mountain
}

const CAMPS: readonly {
  id: keyof typeof CAMP_STARTS
  House: () => React.ReactNode
}[] = [
  { id: 'prodios', House: Lodge },
  { id: 'roorkee', House: Dome },
  { id: 'plutos', House: Office },
]

export function Camps({ mountain }: CampsProps) {
  const { ruler, face, phone, compact, y, height, tall, gate, cutBase } =
    mountain
  const scale = phone ? Math.min(0.25, face / 285) : Math.min(1, face / 270)
  const beside = compact ? gate + tall * 0.45 : ruler + 60
  const town = Math.min(1.6, (cutBase(height) - beside - 6) / 236)
  const x = ruler + (phone ? 1 : face * 0.06)
  return (
    <>
      {CAMPS.map(({ id, House }) => (
        <g
          key={id}
          transform={`translate(${x} ${y(startOf(CAMP_STARTS[id])) - 128 * scale}) scale(${scale})`}
        >
          <House />
        </g>
      ))}
      <g
        transform={`translate(${beside} ${height - 168 * town}) scale(${town})`}
      >
        <Town />
      </g>
    </>
  )
}

export function Tent() {
  return (
    <>
      <Line
        points={[
          [70, 34],
          [70, 4],
        ]}
      />
      <g className="m-flag" style={{ transformOrigin: '70px 6px' }}>
        <Shape
          points={[
            [70, 2],
            [104, 10],
            [70, 20],
          ]}
          fill={PAINT.yellow}
          width={3}
        />
      </g>
      <Shape
        points={[
          [4, 128],
          [70, 30],
          [136, 128],
        ]}
        fill={PAINT.teal}
        width={5}
      />
      <Shade
        points={[
          [70, 34],
          [134, 127],
          [96, 127],
        ]}
      />
      <Shape
        points={[
          [48, 128],
          [70, 62],
          [90, 128],
        ]}
        fill={PAINT.deep}
      />
      <Shape
        points={[
          [70, 62],
          [90, 128],
          [104, 126],
        ]}
        fill={PAINT.lamp}
        width={3}
      />
    </>
  )
}

function Lodge() {
  return (
    <>
      <Shape points={box(12, 58, 118, 70)} fill={PAINT.cream} width={5} />
      <Shade points={box(98, 60, 30, 66)} />
      <Shape
        points={[
          [0, 62],
          [34, 18],
          [112, 18],
          [142, 62],
        ]}
        fill={PAINT.berry}
        width={5}
      />
      <Shape points={box(96, 4, 14, 26)} fill={PAINT.wood} />
      {[24, 54, 102].map((x) => (
        <Shape
          key={x}
          points={box(x, 72, 18, 20)}
          fill={PAINT.lamp}
          width={3}
        />
      ))}
      <Shape points={box(78, 92, 20, 36)} fill={PAINT.teal} width={3.5} />
      <Line
        points={[
          [8, 100],
          [74, 100],
        ]}
      />
      {[14, 34, 54, 72].map((x) => (
        <Line
          key={x}
          points={[
            [x, 100],
            [x, 127],
          ]}
          width={3}
        />
      ))}
    </>
  )
}

function Dome() {
  return (
    <>
      <Shape points={box(4, 74, 134, 54)} fill={PAINT.paper} width={5} />
      <Shape
        points={[
          [40, 74],
          [71, 54],
          [102, 74],
        ]}
        fill={PAINT.cream}
      />
      <Shape points={box(50, 42, 42, 18)} fill={PAINT.paper} />
      <Shape
        points={[...arc(71, 42, 25, 27, 180, 360)]}
        fill={PAINT.sky}
        width={5}
      />
      <Line
        points={[
          [71, 16],
          [71, 2],
        ]}
      />
      {[14, 32, 50, 84, 102, 120].map((x) => (
        <Shape
          key={x}
          points={box(x, 82, 8, 46)}
          fill={PAINT.cream}
          width={3}
        />
      ))}
      <Shape points={box(63, 92, 16, 36)} fill={PAINT.berry} width={3.5} />
      <Shade points={box(112, 78, 24, 48)} />
    </>
  )
}

function Office() {
  return (
    <>
      <Shape points={box(30, 20, 78, 108)} fill={PAINT.pink} width={5} />
      <Shade points={box(86, 22, 20, 104)} />
      <Shape points={box(24, 12, 90, 12)} fill={PAINT.purple} />
      {[34, 58, 82].map((y) =>
        [40, 62, 84].map((x) => (
          <Shape
            key={`${x}${y}`}
            points={box(x, y, 14, 14)}
            fill={PAINT.lamp}
            width={3}
          />
        )),
      )}
      <Shape points={box(58, 104, 22, 24)} fill={PAINT.deep} width={3.5} />
    </>
  )
}

function Town() {
  return (
    <>
      <Shape points={box(96, 60, 128, 108)} fill={PAINT.cream} width={5} />
      <Shade points={box(190, 64, 32, 102)} />
      <Shape points={box(88, 48, 144, 16)} fill={PAINT.berry} />
      <Shape points={box(142, 6, 36, 46)} fill={PAINT.cream} />
      <Shape
        points={[
          [136, 10],
          [160, -16],
          [184, 10],
        ]}
        fill={PAINT.berry}
      />
      <Shape points={oval(160, 28, 10)} fill={PAINT.paper} width={3} />
      <Line
        points={[
          [160, 28],
          [160, 21],
        ]}
        width={2.5}
      />
      <Line
        points={[
          [160, 28],
          [165, 30],
        ]}
        width={2.5}
      />
      {[74, 106].map((y) =>
        [106, 132, 170, 196].map((x) => (
          <Shape
            key={`${x}${y}`}
            points={box(x, y, 16, 20)}
            fill={PAINT.sky}
            width={3}
          />
        )),
      )}
      <Shape
        points={[...arc(160, 144, 13, 13, 180, 360), [173, 168], [147, 168]]}
        fill={PAINT.teal}
        width={3.5}
      />
      <Shape points={box(6, 104, 62, 64)} fill={PAINT.yellow} width={5} />
      <Shape
        points={[
          [-4, 108],
          [36, 76],
          [78, 108],
        ]}
        fill={PAINT.coral}
        width={5}
      />
      <Shape points={box(28, 132, 18, 36)} fill={PAINT.purple} width={3.5} />
    </>
  )
}
