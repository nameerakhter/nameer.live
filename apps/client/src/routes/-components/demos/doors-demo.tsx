import { useState } from 'react'

import { cue } from '../sound/cues'

import { DemoStage, Hotspot } from './demo-stage'
import { PAINT } from './paint'

const DEPARTMENTS = [
  { name: 'Revenue', services: 14, wall: PAINT.yellow, door: PAINT.deep },
  {
    name: 'School Education',
    services: 32,
    wall: PAINT.sky,
    door: PAINT.berry,
  },
  { name: 'Fisheries', services: 7, wall: PAINT.pink, door: PAINT.purple },
  { name: 'Forest', services: 8, wall: PAINT.lavender, door: PAINT.teal },
  { name: 'Cane and Sugar', services: 38, wall: '#ffd9a8', door: PAINT.red },
  { name: 'Soldier Welfare', services: 5, wall: '#a9dfc6', door: PAINT.purple },
] as const

const WIDTH = 560 / 3
const HEIGHT = 195

export function DoorsDemo() {
  const [open, setOpen] = useState<readonly string[]>([])
  const last = DEPARTMENTS.find((item) => item.name === open[open.length - 1])

  function toggle(name: string) {
    cue('door')
    setOpen((names) =>
      names.includes(name)
        ? names.filter((other) => other !== name)
        : [...names, name],
    )
  }

  return (
    <DemoStage
      hint={
        last
          ? `${last.name}: ${last.services} services behind this door.`
          : 'Six of 93 departments. Open a door to count services.'
      }
      art={DEPARTMENTS.map((item, index) => (
        <House
          key={item.name}
          index={index}
          {...item}
          open={open.includes(item.name)}
        />
      ))}
      words={DEPARTMENTS.map((item, index) => (
        <text
          key={item.name}
          x={((index % 3) + 0.5) * WIDTH}
          y={Math.floor(index / 3) * HEIGHT + 38}
          fontSize={18.5}
          fontWeight={600}
          textAnchor="middle"
        >
          {item.name}
        </text>
      ))}
    >
      {DEPARTMENTS.map((item, index) => (
        <Hotspot
          key={item.name}
          box={[
            (index % 3) * WIDTH,
            Math.floor(index / 3) * HEIGHT,
            WIDTH,
            HEIGHT,
          ]}
          label={`${item.name} door`}
          pressed={open.includes(item.name)}
          onClick={() => toggle(item.name)}
        />
      ))}
    </DemoStage>
  )
}

type HouseProps = (typeof DEPARTMENTS)[number] & {
  index: number
  open: boolean
}

function House({ index, name, services, wall, door, open }: HouseProps) {
  return (
    <g
      transform={`translate(${(index % 3) * WIDTH} ${Math.floor(index / 3) * HEIGHT})`}
    >
      <rect width={WIDTH} height={HEIGHT} fill={wall} />
      <path d={`M${WIDTH - 22} 0h22v${HEIGHT}h-22z`} className="ink-shade" />
      <path d="M12 98h26v36h-26zM149 98h26v36h-26z" fill={PAINT.lamp} />
      <path d="M25 98v36M12 116h26M162 98v36M149 116h26" strokeWidth={2.5} />
      <path
        d="M8 152l12 2M150 160l14-2M14 72l10 1M158 76l12-1"
        strokeWidth={2}
      />
      <path
        d="M48 187V92Q48 58 93 58T138 92V187z"
        fill={PAINT.lamp}
        strokeWidth={5}
      />
      <text
        x={98}
        y={148}
        fontSize={56}
        textAnchor="middle"
        stroke="none"
        fill={PAINT.ink}
        className="font-display"
      >
        {services}
      </text>
      <g className="demo-door" data-open={open}>
        <path
          d="M48 187V92Q48 58 93 58T138 92V187z"
          fill={door}
          strokeWidth={5}
        />
        <path d="M118 66Q138 74 138 92V187h-20z" className="ink-shade" />
        <path d="M93 58V187" strokeWidth={2.5} />
        <circle
          cx={104}
          cy={134}
          r={4.5}
          fill={PAINT.yellow}
          strokeWidth={2.5}
        />
        <circle
          cx={82}
          cy={134}
          r={4.5}
          fill={PAINT.yellow}
          strokeWidth={2.5}
        />
        <Emblem name={name} />
      </g>
      <path d="M36 185h114v10H36z" fill={PAINT.cream} />
      <path d="M7 14l172-3v36l-172 1z" fill={PAINT.cream} strokeWidth={3.5} />
    </g>
  )
}

function Emblem({ name }: { name: HouseProps['name'] }) {
  switch (name) {
    case 'Revenue':
      return (
        <>
          <circle cx={93} cy={98} r={18} fill={PAINT.yellow} strokeWidth={3} />
          <path
            d="M86 90h14M86 96h14M89 90q10 3 0 11l8 8"
            fill="none"
            strokeWidth={2.5}
          />
        </>
      )
    case 'School Education':
      return (
        <path
          d="M93 90q-10-8-24-5v24q14-3 24 5q10-8 24-5V85q-14-3-24 5zv24"
          fill={PAINT.cream}
          strokeWidth={3}
        />
      )
    case 'Fisheries':
      return (
        <>
          <path
            d="M72 98q18-20 36 0l12-10v20l-12-10q-18 20-36 0z"
            fill={PAINT.sky}
            strokeWidth={3}
          />
          <circle cx={82} cy={96} r={1.5} fill={PAINT.ink} />
        </>
      )
    case 'Forest':
      return (
        <path
          d="M93 78l-20 30h15v10h10v-10h15z"
          fill={PAINT.yellow}
          strokeWidth={3}
        />
      )
    case 'Cane and Sugar':
      return (
        <path
          d="M80 116l4-40h7l-4 40zM96 116l4-40h7l-4 40zM82 100h7M98 100h7M84 88h7M100 88h7M88 76q-2-10-14-10M104 76q2-10 14-10"
          fill={PAINT.green}
          strokeWidth={3}
        />
      )
    case 'Soldier Welfare':
      return (
        <>
          <path d="M84 78h18l-5 16h-8z" fill={PAINT.coral} strokeWidth={3} />
          <circle cx={93} cy={105} r={13} fill={PAINT.yellow} strokeWidth={3} />
        </>
      )
  }
}
