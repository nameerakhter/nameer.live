import { useState } from 'react'

import { cue } from '../sound/cues'

import { DemoStage, PHONE_HEIGHT } from './demo-stage'
import { PAINT } from './paint'
import { usePhone } from './use-phone'

type Layer = {
  name: string
  places: number
  color: string
  pins: readonly (readonly [x: number, y: number])[]
}

const LAYERS: readonly Layer[] = [
  {
    name: 'Ashrams',
    places: 89,
    color: PAINT.coral,
    pins: [
      [512, 118],
      [472, 180],
      [300, 146],
      [430, 262],
      [262, 246],
    ],
  },
  {
    name: 'Dharmshalas',
    places: 204,
    color: PAINT.pink,
    pins: [
      [344, 98],
      [396, 60],
      [300, 190],
      [520, 210],
      [462, 316],
      [250, 306],
      [540, 60],
      [398, 344],
    ],
  },
  {
    name: 'ATMs',
    places: 225,
    color: PAINT.yellow,
    pins: [
      [372, 134],
      [330, 60],
      [482, 86],
      [258, 186],
      [496, 262],
      [420, 212],
      [286, 280],
      [536, 330],
      [436, 366],
    ],
  },
  {
    name: 'Bus stations',
    places: 5,
    color: PAINT.red,
    pins: [
      [318, 122],
      [508, 296],
    ],
  },
]

const PHONE_TOP = 50
const PIN_HEIGHT = 48

export function MapDemo() {
  const phone = usePhone()
  const [shown, setShown] = useState<readonly string[]>(['Ashrams'])
  const total = LAYERS.filter((layer) => shown.includes(layer.name)).reduce(
    (sum, layer) => sum + layer.places,
    0,
  )

  function toggle(name: string) {
    cue('tick')
    setShown((names) =>
      names.includes(name)
        ? names.filter((other) => other !== name)
        : [...names, name],
    )
  }

  return (
    <DemoStage
      hint={
        phone
          ? `${total} places. Real counts, pins drawn by eye.`
          : `${total} places shown. The counts are from the live map, the pins are drawn by eye.`
      }
      phoneTop={PHONE_TOP}
      art={
        <>
          <Land />
          {phone && <West />}
          {LAYERS.filter((layer) => shown.includes(layer.name)).map((layer) => (
            <g key={layer.name}>
              {layer.pins
                .filter(([, y]) => !phone || fitsPhone(y))
                .map(([x, y], index) => (
                  <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
                    <g
                      className="demo-drop"
                      style={{ animationDelay: `${index * 40}ms` }}
                    >
                      <path
                        d="M0 0q-17-18-17-31a17 17 0 0 1 34 0q0 13-17 31z"
                        fill={layer.color}
                        strokeWidth={3.5}
                      />
                      <circle
                        cy={-31}
                        r={5.5}
                        fill={PAINT.cream}
                        strokeWidth={2.5}
                      />
                    </g>
                  </g>
                ))}
            </g>
          ))}
        </>
      }
      choices={LAYERS.map((layer, index) => ({
        label: layer.name,
        detail: layer.places,
        box: [14, 34 + index * 82, 196, 62],
        pressed: shown.includes(layer.name),
        onClick: () => toggle(layer.name),
      }))}
    />
  )
}

function fitsPhone(y: number) {
  return y - PIN_HEIGHT > PHONE_TOP && y < PHONE_TOP + PHONE_HEIGHT - 4
}

function West() {
  return (
    <>
      <path
        d="M-4 150q50-54 96-20 40-36 92 6v28q-90 30-188 14z"
        fill="#58b27c"
        strokeWidth={3}
      />
      <path
        d="M30 134l14-26 14 26M74 122l12-22 12 22M126 132l13-24 13 24M30 262l12-22 12 22M196 306l11-20 11 20"
        fill="none"
        strokeWidth={3}
      />
      <Temple x={112} y={270} />
      <path
        d="M144 304l18-28 18 28zM46 316l17-27 17 27zM162 276v-9l9 4-9 4M63 289v-9l9 4-9 4"
        fill={PAINT.cream}
        strokeWidth={3}
      />
    </>
  )
}

function Land() {
  return (
    <>
      <rect width={560} height={390} fill="#a8d86e" />
      <path d="M560 0v170q-60-30-70-90T440 0z" fill="#58b27c" />
      <path d="M0 0h330q-20 60-100 80T90 170 0 210z" fill="#58b27c" />
      <path
        d="M250 40l12-22 12 22M210 66l10-18 12 18M520 40l12-22 12 22M534 96l10-18 12 18"
        fill="none"
        strokeWidth={3}
      />
      <path
        d="M400-10Q470 70 402 140T342 262Q330 340 220 400H360Q440 330 430 262T500 150 500-10z"
        fill={PAINT.lamp}
        strokeWidth={3}
      />
      <path
        d="M424-10Q490 74 424 146T362 266Q350 340 262 400H334Q412 330 404 262T470 150 474-10z"
        fill={PAINT.sky}
        strokeWidth={4.5}
      />
      <path
        d="M452 30q14 34 2 62M440 128q-22 30-34 52M386 214q-8 30-6 56M372 300q-14 34-40 62"
        fill="none"
        strokeWidth={2.5}
      />
      <Bridge x={394} y={170} turn={18} />
      <Bridge x={338} y={300} turn={10} />
      <Temple x={474} y={376} />
      {[
        [226, 366],
        [262, 352],
        [516, 158],
        [548, 170],
        [544, 252],
      ].map(([x, y]) => (
        <path
          key={x}
          d={`M${x - 16} ${y}l16-26 16 26zM${x} ${y - 26}v-9l9 4-9 4M${x} ${y}v-12`}
          fill={PAINT.cream}
          strokeWidth={3}
        />
      ))}
    </>
  )
}

type PlacedProps = { x: number; y: number }

function Bridge({ x, y, turn }: PlacedProps & { turn: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      {[6, 24, 42, 60].map((at) => (
        <ellipse
          key={at}
          cx={at}
          cy={10}
          rx={6}
          ry={10}
          fill={PAINT.berry}
          strokeWidth={3}
        />
      ))}
      <path d="M-10 0h86v10h-86z" fill={PAINT.fur} strokeWidth={3} />
    </g>
  )
}

function Temple({ x, y }: PlacedProps) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-24 0v-26h48V0z" fill={PAINT.cream} />
      <path d="M-20-26q2-36 20-46 18 10 20 46z" fill={PAINT.coral} />
      <path
        d="M0-72v-18l15 6-15 7M-8 0v-14h16V0"
        fill={PAINT.red}
        strokeWidth={3}
      />
    </g>
  )
}
