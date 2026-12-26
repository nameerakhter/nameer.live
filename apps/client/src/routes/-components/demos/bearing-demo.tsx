import { useState } from 'react'

import { cue } from '../sound/cues'

import { DemoStage, InkLayer, STAGE } from './demo-stage'
import { PAINT } from './paint'
import { usePhone } from './use-phone'

type Fault = 'Normal' | 'Ball' | 'Inner race' | 'Outer race'

type Condition = {
  name: Fault
  verdict: string
  knocks?: number
  recall: number
}

const CONDITIONS: readonly Condition[] = [
  {
    name: 'Normal',
    verdict: 'Normal bearing',
    recall: 100,
  },
  {
    name: 'Ball',
    verdict: 'Ball fault',
    knocks: 141.1,
    recall: 97,
  },
  {
    name: 'Inner race',
    verdict: 'Inner race fault',
    knocks: 162.1,
    recall: 100,
  },
  {
    name: 'Outer race',
    verdict: 'Outer race fault',
    knocks: 107.3,
    recall: 100,
  },
]

const PIXELS_PER_MS = 7.7
const WAVE_SPEED = 100
const SCREEN = { x: 304, y: 22, width: 240, height: 170 }
const CENTRE = 'translate(148 160)'

const KNOCKS: Record<Fault, { gap: number; perLoop: number }> = {
  Normal: { gap: 8, perLoop: 4 },
  Ball: { gap: 7.09, perLoop: 4 },
  'Inner race': { gap: 6.17, perLoop: 11 },
  'Outer race': { gap: 9.32, perLoop: 3 },
}

declare module 'react' {
  interface CSSProperties {
    '--loop'?: string
  }
}

export function BearingDemo() {
  const phone = usePhone()
  const [chosen, setChosen] = useState(1)
  const { name, verdict, knocks, recall } = CONDITIONS[chosen]

  function choose(index: number) {
    cue(index === 0 ? 'tick' : 'fault')
    setChosen(index)
  }

  return (
    <DemoStage
      phoneTop={18}
      hint={
        phone
          ? `The paper’s model caught ${recall}% at no motor load.`
          : `The paper’s model caught ${recall}% of these at no motor load. 1,796 rpm, sketched wave.`
      }
      art={
        <>
          <rect width={560} height={390} fill={PAINT.deep} />
          <path d="M0 312h560v78H0z" fill={PAINT.purple} />
          <path d="M44 300h196l14 26H30z" fill={PAINT.berry} />
          <Housing fault={name} />
          <path
            d="M300 22l246-6 2 178-246 4z"
            fill={PAINT.paper}
            strokeWidth={5}
          />
          <path
            d="M304 68h240M304 108h240M304 148h240M364 22v170M424 22v170M484 22v170"
            strokeWidth={1.5}
            opacity={0.3}
          />
          <path
            d="M300 212l246-3 1 92-246 3z"
            fill={PAINT.yellow}
            strokeWidth={5}
          />
        </>
      }
      moving={
        <>
          <Balls fault={name} />
          <Shaft fault={name} />
          <Wave key={name} fault={name} />
        </>
      }
      words={
        <>
          {phone && (
            <text
              x={312}
              y={182}
              fontSize={23.5}
              fontWeight={500}
              stroke={PAINT.paper}
              strokeWidth={8}
              paintOrder="stroke"
            >
              1,796 rpm, a sketch
            </text>
          )}
          <text
            x={phone ? 311 : 316}
            y={phone ? 243 : 246}
            fontSize={phone ? 27 : 24}
            className="font-display"
          >
            {verdict}
          </text>
          <text
            x={phone ? 311 : 316}
            y={phone ? 274 : 282}
            fontSize={phone ? 23 : 20}
            fontWeight={500}
          >
            {knocks
              ? `${knocks} knocks${phone ? '/' : ' a '}second`
              : 'No repeating knock'}
          </text>
        </>
      }
      choices={CONDITIONS.map((fault, index) => ({
        label: fault.name,
        box: [10 + index * 137, 324, 129, 60],
        pressed: index === chosen,
        onClick: () => choose(index),
      }))}
    />
  )
}

function Housing({ fault }: { fault: Fault }) {
  return (
    <g transform={CENTRE}>
      <circle
        r={136}
        fill={fault === 'Outer race' ? PAINT.red : PAINT.yellow}
        strokeWidth={6}
      />
      <path
        d="M96-96A136 136 0 0 1-96 96L-87 87A123 123 0 0 0 87-87z"
        className="ink-shade"
      />
      <circle r={123} fill="#17545f" />
      {fault === 'Outer race' && (
        <g transform="translate(0 130)">
          <Pit />
        </g>
      )}
    </g>
  )
}

function Balls({ fault }: { fault: Fault }) {
  return (
    <InkLayer className="demo-spin demo-cage">
      <g transform={CENTRE}>
        {Array.from({ length: 9 }, (_, index) => (
          <g key={index} transform={`rotate(${index * 40}) translate(0 -102)`}>
            <circle
              r={20}
              fill={fault === 'Ball' && index === 0 ? PAINT.red : '#d6e8f5'}
            />
            {fault === 'Ball' && index === 0 && <Pit />}
          </g>
        ))}
      </g>
    </InkLayer>
  )
}

function Shaft({ fault }: { fault: Fault }) {
  return (
    <InkLayer className="demo-spin">
      <g transform={CENTRE}>
        <circle
          r={81}
          fill={fault === 'Inner race' ? PAINT.red : PAINT.coral}
        />
        {fault === 'Inner race' && (
          <g transform="translate(0 -73)">
            <Pit />
          </g>
        )}
        <circle r={65} fill={PAINT.purple} />
        <path d="M46-46A65 65 0 0 1-46 46Q20 20 46-46z" className="ink-shade" />
        <path d="M-9-63h18v20h-18z" fill={PAINT.ink} />
        <circle r={9} fill={PAINT.ink} />
      </g>
    </InkLayer>
  )
}

function Wave({ fault }: { fault: Fault }) {
  const loop = loopWidth(fault)
  const width = loop + SCREEN.width
  const seconds = loop / WAVE_SPEED

  return (
    <div
      className="absolute overflow-clip"
      style={{
        left: `${(SCREEN.x / STAGE.width) * 100}%`,
        top: `${(SCREEN.y / STAGE.height) * 100}%`,
        width: `${(SCREEN.width / STAGE.width) * 100}%`,
        height: `${(SCREEN.height / STAGE.height) * 100}%`,
      }}
    >
      <div
        className="ink-layer demo-wave h-full"
        style={{
          '--loop': `${(-loop / width) * 100}%`,
          width: `${(width / SCREEN.width) * 100}%`,
          animationDuration: `${seconds}s`,
          animationTimingFunction: `steps(${Math.round(seconds * 12)})`,
        }}
      >
        <svg viewBox={`0 0 ${width} ${SCREEN.height}`} className="size-full">
          <path
            className="ink-still"
            d={wavePath(fault)}
            fill="none"
            stroke={fault === 'Normal' ? PAINT.deep : PAINT.red}
            strokeWidth={3.5}
          />
        </svg>
      </div>
    </div>
  )
}

function Pit() {
  return (
    <path
      d="M-3-8l6 5-7 4 6 7"
      fill="none"
      stroke={PAINT.cream}
      strokeWidth={4}
    />
  )
}

function loopWidth(fault: Fault) {
  const { gap, perLoop } = KNOCKS[fault]
  return gap * perLoop * PIXELS_PER_MS
}

function wavePath(fault: Fault) {
  const loop = loopWidth(fault)
  const count = Math.ceil((loop + SCREEN.width) / 2)
  const points = Array.from({ length: count + 1 }, (_, index) => {
    const at = (index * 2) % loop
    const turn = (at / loop) * Math.PI * 2
    const hum = Math.sin(turn * 23) * 3 + Math.sin(turn * 41) * 2.5
    return `${index * 2} ${(85 + hum + knock(fault, at)).toFixed(1)}`
  })
  return `M${points.join('L')}`
}

function knock(fault: Fault, at: number) {
  const { gap, perLoop } = KNOCKS[fault]
  const spacing = gap * PIXELS_PER_MS
  const since = at % spacing
  const strike = Math.floor(at / spacing)
  const ringing = Math.exp(-since / 9) * Math.cos(since * 0.85)
  switch (fault) {
    case 'Normal':
      return 0
    case 'Ball':
      return ringing * (strike % 2 ? 15 : 24)
    case 'Inner race':
      return ringing * (34 + 16 * Math.cos((strike / perLoop) * Math.PI * 4))
    case 'Outer race':
      return ringing * 72
  }
}
