import { Line, Shade, Shape } from '../drawn'
import { arc, box, oval } from '../ink'

import { PAINT } from './palette'

const DOORS = [
  PAINT.coral,
  PAINT.yellow,
  PAINT.teal,
  PAINT.pink,
  PAINT.sky,
  PAINT.green,
  PAINT.berry,
]

export function ServiceDoors() {
  return (
    <>
      {[0, 1, 2].map((row) => {
        const y = 14 + row * 68
        return (
          <g key={row}>
            {Array.from({ length: 7 }, (_, i) => {
              const x = 18 + i * 53
              const color = DOORS[(i * 3 + row * 2) % DOORS.length]
              const opens = (i * 5 + row * 3) % 4 === 0
              return (
                <g key={i}>
                  <Shape points={arch(x, y, 38, 54)} fill={PAINT.lamp} />
                  <g
                    className={opens ? 'm-door' : undefined}
                    style={{
                      transformOrigin: `${x}px ${y}px`,
                      animationDelay: `${(i * 0.7 + row * 1.1) % 4}s`,
                    }}
                  >
                    <Shape points={arch(x, y, 38, 54)} fill={color} width={3} />
                    <Shade points={box(x + 26, y + 14, 11, 39)} />
                    <Shape
                      points={oval(x + 29, y + 32, 2.6)}
                      fill={PAINT.cream}
                      width={2}
                    />
                  </g>
                </g>
              )
            })}
            <Shape
              points={box(6, y + 54, 388, 10)}
              fill={PAINT.cream}
              width={3.5}
            />
          </g>
        )
      })}
      <Line
        points={[
          [374, 200],
          [374, 134],
        ]}
      />
      <Line
        points={[
          [390, 200],
          [390, 134],
        ]}
      />
      {[144, 156, 168, 180, 192].map((y) => (
        <Line
          key={y}
          points={[
            [374, y],
            [390, y],
          ]}
          width={3}
        />
      ))}
    </>
  )
}

const arch = (x: number, y: number, w: number, h: number) => [
  ...arc(x + w / 2, y + w / 2, w / 2, w / 2, 180, 360),
  [x + w, y + h] as const,
  [x, y + h] as const,
]
