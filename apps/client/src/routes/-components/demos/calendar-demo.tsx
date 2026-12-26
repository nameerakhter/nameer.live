import { useState } from 'react'

import { cue } from '../sound/cues'

import { DemoStage, Hotspot, PHONE_HEIGHT } from './demo-stage'
import { PAINT } from './paint'
import { usePhone } from './use-phone'

type Role = 'Admin' | 'Participant'

const ROLES: readonly Role[] = ['Admin', 'Participant']

type Sheet = {
  days: readonly number[]
  weekdays: readonly string[]
  firstSlot: number
  corner: { x: number; y: number }
  cell: { width: number; height: number }
}

const MONTH: Sheet = {
  days: Array.from({ length: 31 }, (_, index) => index + 1),
  weekdays: ['S', 'M', 'T', 'W', 'T', 'F', 'S'],
  firstSlot: 3,
  corner: { x: 156, y: 98 },
  cell: { width: 56, height: 54 },
}

// A phone has room for two working weeks with days that a finger can hit.
const TWO_WEEKS: Sheet = {
  days: [5, 6, 7, 8, 9, 10, 12, 13, 14, 15, 16, 17],
  weekdays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  firstSlot: -5,
  corner: { x: 0, y: 77 },
  cell: { width: 560 / 6, height: (PHONE_HEIGHT - 77) / 2 },
}

function cellOf(day: number, { firstSlot, corner, cell }: Sheet) {
  const slot = day + firstSlot
  return {
    x: corner.x + (slot % 7) * cell.width,
    y: corner.y + Math.floor(slot / 7) * cell.height,
  }
}

export function CalendarDemo() {
  const phone = usePhone()
  const sheet = phone ? TWO_WEEKS : MONTH
  const { corner, cell } = sheet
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

  const marked = booked.filter((day) => sheet.days.includes(day))
  const trainings = `${marked.length} ${marked.length === 1 ? 'training' : 'trainings'}`
  const hint =
    role === 'Admin'
      ? phone
        ? `${trainings}. Press a day to add one.`
        : `${trainings}. You are the admin, so press a day to add one.`
      : refused
        ? phone
          ? 'Not allowed. Only an admin can do that.'
          : 'Not allowed. Only an admin can change the calendar.'
        : phone
          ? 'You are a participant. Try to add a day.'
          : 'You are a participant now. Try to change a day.'

  return (
    <DemoStage
      hint={hint}
      art={
        <>
          {phone ? <PhonePaper /> : <WallPaper />}
          <Grid sheet={sheet} />
          {marked.map((day) => {
            const { x, y } = cellOf(day, sheet)
            return (
              <g
                key={day}
                transform={`translate(${x + cell.width / 2} ${y + cell.height / 2}) scale(${phone ? 1.6 : 1})`}
              >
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
          {!phone && (
            <>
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
          )}
        </>
      }
      words={
        <>
          <text
            x={phone ? 20 : 172}
            y={phone ? 32 : 52}
            fontSize={phone ? 28 : 26}
            className="font-display"
            fill={PAINT.paper}
          >
            October 2026
          </text>
          {sheet.weekdays.map((day, index) => (
            <text
              key={index}
              x={corner.x + (index + 0.5) * cell.width}
              y={corner.y - 9}
              fontSize={phone ? 23.5 : 18}
              fontWeight={600}
              textAnchor="middle"
            >
              {day}
            </text>
          ))}
          {sheet.days
            .filter((day) => !booked.includes(day))
            .map((day) => {
              const { x, y } = cellOf(day, sheet)
              return (
                <text
                  key={day}
                  x={x + cell.width / 2}
                  y={y + cell.height / 2 + (phone ? 12 : 8)}
                  fontSize={phone ? 34 : 21}
                  textAnchor="middle"
                >
                  {day}
                </text>
              )
            })}
          {!phone && (
            <>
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
          )}
        </>
      }
      choices={
        phone
          ? ROLES.map((item) => ({
              label: item,
              icon: <Face admin={item === 'Admin'} />,
              box: [0, 0, 0, 0],
              pressed: role === item,
              onClick: () => changeRole(item),
            }))
          : []
      }
    >
      {!phone &&
        ROLES.map((item, index) => (
          <Hotspot
            key={item}
            box={[8, 18 + index * 180, 128, 168]}
            label={`Use the calendar as: ${item}`}
            pressed={role === item}
            onClick={() => changeRole(item)}
          />
        ))}
      {sheet.days.map((day) => {
        const { x, y } = cellOf(day, sheet)
        return (
          <Hotspot
            key={day}
            box={[x, y, cell.width, cell.height]}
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

function WallPaper() {
  return (
    <>
      <rect width={560} height={390} fill={PAINT.coral} />
      <path d="M0 300q160-40 300-10t260-20v120H0z" fill={PAINT.berry} />
      <path d="M150 22l400-6 2 360-400 4z" fill={PAINT.paper} strokeWidth={5} />
      <path d="M150 22l400-6v46l-400 3z" fill={PAINT.deep} strokeWidth={5} />
      <path d="M200 10v22M350 8v22M500 6v22" strokeWidth={8} />
    </>
  )
}

function PhonePaper() {
  return (
    <>
      <rect width={560} height={PHONE_HEIGHT} fill={PAINT.paper} />
      <path d="M-4-4h568v48l-568 2z" fill={PAINT.deep} strokeWidth={5} />
      <path d="M300-6v22M400-6v22M500-6v22" strokeWidth={8} />
    </>
  )
}

function Face({ admin }: { admin: boolean }) {
  return (
    <svg viewBox="32 18 64 72" aria-hidden className="ink-art h-7 w-6">
      <Head hat={admin ? PAINT.yellow : undefined} />
    </svg>
  )
}

function Grid({ sheet: { weekdays, days, corner, cell } }: { sheet: Sheet }) {
  const rows = days.length === 31 ? 5 : 2
  const across = weekdays
    .slice(1)
    .map(
      (_, index) =>
        `M${corner.x + (index + 1) * cell.width} ${corner.y}v${rows * cell.height}`,
    )
  const down = Array.from(
    { length: rows },
    (_, row) =>
      `M${corner.x} ${corner.y + row * cell.height}h${weekdays.length * cell.width}`,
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
      <Head hat={hat} />
    </g>
  )
}

function Head({ hat }: { hat?: string }) {
  return (
    <>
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
    </>
  )
}
