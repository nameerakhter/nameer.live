import { Shade, Shape } from '../career/drawn'
import { INK, box, chance, oval } from '../career/ink'

const POST = ['#ffc4c6', '#fff3d6', '#ffd94d', '#b9dcf8', '#b9ead2', '#ffbfa3']

export function Office() {
  return (
    <>
      <Shape points={box(-150, -14, 300, 16)} fill="#c9bff0" />
      <Shape points={box(-132, -150, 264, 138)} fill="#fff3d6" />
      <Shade
        points={[
          [96, -148],
          [130, -148],
          [130, -14],
          [72, -14],
        ]}
      />
      <Shape points={box(-84, -118, 168, 62)} fill="#4a3d94" />
      {Array.from({ length: 24 }, (_, i) => {
        const x = -78 + (i % 8) * 20
        const y = -114 + Math.floor(i / 8) * 19
        return (
          <g key={i}>
            <path
              d={`M${x} ${y}h17v15h-17z`}
              fill={i % 3 ? '#b0744e' : '#c58a5a'}
            />
            {chance(i + 3) > 0.42 && (
              <path
                d={`M${x + 3} ${y + 5}h11v8h-11z`}
                fill={POST[i % POST.length]}
              />
            )}
          </g>
        )
      })}
      <Shape points={box(-84, -48, 168, 34)} fill="#ffc4c6" />
      <Shape points={box(-94, -58, 188, 11)} fill="#8a4a7a" width={3.5} />
      {POST.map((color, i) => (
        <Shape
          key={color}
          points={box(-72 + i * 25, -65 - (i % 3) * 4, 21, 6 + (i % 3) * 4)}
          fill={color}
          width={2.4}
          seed={i}
        />
      ))}
      <Shape points={box(-122, -108, 24, 42)} fill="#4a3d94" width={3.5} />
      <Shape points={box(98, -108, 24, 42)} fill="#4a3d94" width={3.5} />
      <Shape
        points={[
          [-168, -138],
          [-128, -212],
          [128, -212],
          [168, -138],
        ]}
        fill="#35b3a4"
        width={5}
      />
      <Shade
        points={[
          [84, -210],
          [127, -210],
          [165, -140],
          [70, -140],
        ]}
      />
      <Shape points={box(-86, -196, 172, 48)} fill="#8a4a7a" />
      <Shape points={box(-80, -190, 160, 36)} fill="#ffd94d" width={2.5} />
      <text
        y={-162}
        textAnchor="middle"
        fontSize={29}
        fill={INK}
        className="font-display"
      >
        Post office
      </text>
    </>
  )
}

export function Postbox() {
  return (
    <>
      <Shape points={box(-20, -10, 40, 11)} fill="#ffc21f" />
      <Shape points={box(-16, -64, 32, 55)} fill="#ffc21f" />
      <Shape points={oval(0, -66, 20, 12)} fill="#ffc21f" />
      <path d="M-10 -52h20v6h-20z" fill={INK} />
      <path d="M-8 -38h16v14h-16z" fill="#fff3d6" />
      <Shade
        points={[
          [6, -62],
          [15, -62],
          [15, -10],
          [2, -10],
        ]}
      />
    </>
  )
}
