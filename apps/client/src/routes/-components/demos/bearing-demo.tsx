import { useState } from 'react'

import { cue } from '../sound/cues'

import { DemoStage, Hotspot } from './demo-stage'
import { PAINT } from './paint'

type Fault = 'Normal' | 'Ball' | 'Inner race' | 'Outer race'

type Condition = {
  name: Fault
  verdict: string
  strikes: string
  recall: number
}

const CONDITIONS: readonly Condition[] = [
  {
    name: 'Normal',
    verdict: 'Normal bearing',
    strikes: 'No repeating knock',
    recall: 100,
  },
  {
    name: 'Ball',
    verdict: 'Ball fault',
    strikes: '141.1 knocks a second',
    recall: 97,
  },
  {
    name: 'Inner race',
    verdict: 'Inner race fault',
    strikes: '162.1 knocks a second',
    recall: 100,
  },
  {
    name: 'Outer race',
    verdict: 'Outer race fault',
    strikes: '107.3 knocks a second',
    recall: 100,
  },
]

const PIXELS_PER_MS = 7.7
const WAVE_SPEED = 100
const SCREEN = 240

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
  const [chosen, setChosen] = useState(1)
  const { name, verdict, strikes, recall } = CONDITIONS[chosen]
  const loop = loopWidth(name)

  function choose(index: number) {
    cue(index === 0 ? 'tick' : 'fault')
    setChosen(index)
  }

  return (
    <DemoStage
      hint={`At 1,796 rpm. In the paper, the model caught ${recall}% of these at no motor load. The wave is a sketch.`}
      art={
        <>
          <rect width={560} height={390} fill={PAINT.deep} />
          <path d="M0 312h560v78H0z" fill={PAINT.purple} />
          <path d="M44 300h196l14 26H30z" fill={PAINT.berry} />
          <Bearing fault={name} />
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
          <svg x={304} y={22} width={240} height={170} viewBox="0 0 240 170">
            <g
              key={name}
              className="demo-wave"
              style={{
                '--loop': `${-loop}px`,
                animationDuration: `${loop / WAVE_SPEED}s`,
                animationTimingFunction: `steps(${Math.round((loop / WAVE_SPEED) * 12)})`,
              }}
            >
              <path
                d={wavePath(name)}
                fill="none"
                stroke={name === 'Normal' ? PAINT.deep : PAINT.red}
                strokeWidth={3.5}
              />
            </g>
          </svg>
          <path
            d="M300 212l246-3 1 92-246 3z"
            fill={PAINT.yellow}
            strokeWidth={5}
          />
        </>
      }
      words={
        <>
          <text x={316} y={246} fontSize={24} className="font-display">
            {verdict}
          </text>
          <text x={316} y={282} fontSize={20} fontWeight={500}>
            {strikes}
          </text>
        </>
      }
    >
      {CONDITIONS.map((fault, index) => (
        <Hotspot
          key={fault.name}
          box={[10 + index * 137, 326, 129, 52]}
          pressed={index === chosen}
          className="ink-choice text-center"
          onClick={() => choose(index)}
        >
          {fault.name}
        </Hotspot>
      ))}
    </DemoStage>
  )
}

function Bearing({ fault }: { fault: Fault }) {
  return (
    <g transform="translate(148 160)">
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
      <g className="demo-spin demo-cage">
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
      <g className="demo-spin">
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
      {fault === 'Outer race' && (
        <g transform="translate(0 130)">
          <Pit />
        </g>
      )}
    </g>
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
  const count = Math.ceil((loop + SCREEN) / 2)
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
