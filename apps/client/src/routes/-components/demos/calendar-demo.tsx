import { useState } from 'react'

import { cue } from '../sound/cues'

import { DemoStage, Hotspot } from './demo-stage'
import { PAINT } from './paint'

type Role = 'Admin' | 'Participant'

const ROLES: readonly Role[] = ['Admin', 'Participant']
const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']
const DAYS = Array.from({ length: 31 }, (_, index) => index + 1)
const FIRST_COLUMN = 4
const CELL = { width: 56, height: 54 }
const CORNER = { x: 156, y: 98 }

function cellOf(day: number) {
  const slot = day - 1 + FIRST_COLUMN
  return {
    x: CORNER.x + (slot % 7) * CELL.width,
    y: CORNER.y + Math.floor(slot / 7) * CELL.height,
  }
}

export function CalendarDemo() {
  const [role, setRole] = useState<Role>('Admin')
  const [booked, setBooked] = useState<readonly number[]>([7, 14, 22])
  const [refused, setRefused] = useState(false)

  function changeRole(next: Role) {
    cue('page')
    setRole(next)
    setRefused(false)
  }

  function pressDay(day: number) {
    if (role === 'Participant') {
      setRefused(true)
      return
    }
    cue('tick')
    setBooked((days) =>
      days.includes(day)
        ? days.filter((other) => other !== day)
        : [...days, day],
    )
  }

  const hint =
    role === 'Admin'
      ? `${booked.length} trainings. You are the admin, so press a day to add one.`
      : refused
        ? 'Not allowed. Only an admin can change the calendar.'
        : 'You are a participant now. Try to change a day.'

  return (
    <DemoStage
      hint={hint}
      art={
        <>
          <rect width={560} height={390} fill={PAINT.coral} />
          <path d="M0 300q160-40 300-10t260-20v120H0z" fill={PAINT.berry} />
          <path
            d="M150 22l400-6 2 360-400 4z"
            fill={PAINT.paper}
            strokeWidth={5}
          />
          <path
            d="M150 22l400-6v46l-400 3z"
            fill={PAINT.deep}
            strokeWidth={5}
          />
          <path d="M200 10v22M350 8v22M500 6v22" strokeWidth={8} />
          <Grid />
          {booked.map((day) => {
            const { x, y } = cellOf(day)
            return (
              <g key={day} transform={`translate(${x + 28} ${y + 27})`}>
                <g className="demo-pop">
                  <circle r={21} fill={PAINT.yellow} strokeWidth={3.5} />
                  <path
                    d="M-11 1l8 9 15-17"
                    fill="none"
                    stroke={PAINT.red}
                    strokeWidth={5.5}
                  />
                </g>
              </g>
            )
          })}
          <Person
            top={26}
            coat={PAINT.teal}
            hat={PAINT.yellow}
            chosen={role === 'Admin'}
          />
          <Person
            top={206}
            coat={PAINT.purple}
            chosen={role === 'Participant'}
          />
        </>
      }
      words={
        <>
          <text
            x={172}
            y={52}
            fontSize={26}
            className="font-display"
            fill={PAINT.cream}
          >
            October 2026
          </text>
          {WEEKDAYS.map((day, index) => (
            <text
              key={index}
              x={CORNER.x + (index + 0.5) * CELL.width}
              y={89}
              fontSize={18}
              fontWeight={600}
              textAnchor="middle"
            >
              {day}
            </text>
          ))}
          {DAYS.filter((day) => !booked.includes(day)).map((day) => {
            const { x, y } = cellOf(day)
            return (
              <text
                key={day}
                x={x + 28}
                y={y + 35}
                fontSize={21}
                textAnchor="middle"
              >
                {day}
              </text>
            )
          })}
          <text
            x={72}
            y={174}
            fontSize={20}
            fontWeight={600}
            textAnchor="middle"
          >
            Admin
          </text>
          <text
            x={72}
            y={354}
            fontSize={18}
            fontWeight={600}
            textAnchor="middle"
          >
            Participant
          </text>
        </>
      }
    >
      {ROLES.map((item, index) => (
        <Hotspot
          key={item}
          box={[8, 18 + index * 180, 128, 168]}
          label={`Use the calendar as: ${item}`}
          pressed={role === item}
          onClick={() => changeRole(item)}
        />
      ))}
      {DAYS.map((day) => {
        const { x, y } = cellOf(day)
        return (
          <Hotspot
            key={day}
            box={[x, y, CELL.width, CELL.height]}
            label={`${day} October`}
            pressed={booked.includes(day)}
            className={role === 'Admin' ? '' : 'cursor-not-allowed'}
            onClick={() => pressDay(day)}
          />
        )
      })}
    </DemoStage>
  )
}

function Grid() {
  const across = [1, 2, 3, 4, 5, 6].map(
    (column) => `M${CORNER.x + column * CELL.width} ${CORNER.y}v270`,
  )
  const down = [0, 1, 2, 3, 4].map(
    (row) => `M${CORNER.x} ${CORNER.y + row * CELL.height}h${7 * CELL.width}`,
  )
  return (
    <path d={[...across, ...down].join('')} strokeWidth={2} opacity={0.55} />
  )
}

type PersonProps = {
  top: number
  coat: string
  hat?: string
  chosen: boolean
}

function Person({ top, coat, hat, chosen }: PersonProps) {
  return (
    <g transform={`translate(8 ${top})`}>
      <path
        d="M2 2l126-4 1 164-126 2z"
        fill={chosen ? PAINT.yellow : PAINT.cream}
        strokeWidth={chosen ? 6 : 3}
      />
      <path d="M24 126q0-38 40-38t40 38z" fill={coat} />
      <path d="M84 126q4-24-4-34 24 6 24 34z" className="ink-shade" />
      <path d="M54 78h20v16q-10 10-20 0z" fill="#b9703f" />
      <circle cx={64} cy={58} r={26} fill="#b9703f" />
      <path
        d="M37 56q-2-34 27-34t27 34q-12-14-27-14T37 56z"
        fill={hat ?? PAINT.ink}
      />
      {hat && (
        <path
          d="M36 50q28-22 56 0M42 34q26-10 44 6"
          fill="none"
          strokeWidth={3}
        />
      )}
      <path d="M54 60v3M74 60v3M56 72q8 6 16 0" fill="none" strokeWidth={3.5} />
    </g>
  )
}
