import { useState } from 'react'

import { cue } from '../sound/cues'

import { DemoStage } from './demo-stage'
import { PAINT } from './paint'
import { usePhone } from './use-phone'

const QUESTIONS = [
  {
    ask: 'How many tries?',
    lines: ['How many', 'tries?'],
    found: [
      'You get 3 attempts.',
      'Your best score is',
      'the one that counts.',
    ],
    phoneFound: [
      'You get 3',
      'attempts. Your',
      'best score is the',
      'one that counts.',
    ],
    top: 124,
  },
  {
    ask: 'Who can apply?',
    lines: ['Who can', 'apply?'],
    found: [
      'Architecture',
      'graduates, and',
      'students in their',
      'final year.',
    ],
    top: 156,
  },
] as const

const LINES = [92, 124, 156, 190, 222, 254, 286]
const ROW = 29

export function BookDemo() {
  const phone = usePhone()
  const [asked, setAsked] = useState<number>()
  const answer = asked === undefined ? undefined : QUESTIONS[asked]
  const found =
    phone && answer && 'phoneFound' in answer
      ? answer.phoneFound
      : (answer?.found ?? [])
  const boxHeight = found.length * ROW + 10
  const isCovered = (line: number) =>
    answer && line > answer.top - 24 && line < answer.top - 12 + boxHeight

  function ask(index: number) {
    cue('page')
    setAsked(index)
  }

  return (
    <DemoStage
      hint={
        answer
          ? phone
            ? 'A real PGETA answer, shortened.'
            : 'He read this first. A real PGETA answer, shortened.'
          : phone
            ? 'Ask the giant. He finds the line first.'
            : 'Ask the giant. He finds the line before he answers.'
      }
      phoneTop={44}
      art={
        <>
          <rect width={560} height={390} fill={PAINT.purple} />
          <path
            d="M0 0h560v70q-130 40-280 10T0 90z"
            fill="#9379dc"
            stroke="none"
          />
          <path
            d="M22 48l250 6h16l250-6v296l-250 8h-16l-250-8z"
            fill={PAINT.berry}
            strokeWidth={5}
          />
          <path
            d="M36 40q130-18 244 12v284q-120-26-244-8z"
            fill={PAINT.paper}
          />
          <path
            d="M524 40q-130-18-244 12v284q120-26 244-8z"
            fill={PAINT.paper}
          />
          <path d="M280 52v284q-22-8-44-11V44z" className="ink-shade" />
          <path d="M280 52v284" />
          {LINES.filter((line) => !isCovered(line)).map((line, index) => (
            <path
              key={line}
              d={`M306 ${line}q30-5 60 0t60 0 ${50 + (index % 3) * 9}-1`}
              fill="none"
              strokeWidth={2.5}
              opacity={0.5}
            />
          ))}
          {answer && (
            <path
              key={asked}
              d={`M294 ${answer.top - 21}l226-4 2 ${boxHeight + 1}-228 3z`}
              fill={PAINT.yellow}
              strokeWidth={0}
              className="demo-late"
            />
          )}
          {asked !== undefined && (
            <path
              key={`leaf-${asked}`}
              d="M524 40q-130-18-244 12v284q120-26 244-8z"
              fill={PAINT.cream}
              className="demo-leaf"
            />
          )}
          <Fingers />
          <g transform="translate(560 0) scale(-1 1)">
            <Fingers />
          </g>
        </>
      }
      words={
        <>
          <text
            x={58}
            y={phone ? 112 : 92}
            fontSize={phone ? 36 : 29}
            className="font-display"
          >
            Ask him
          </text>
          {phone &&
            answer?.lines.map((line, index) => (
              <text key={line} x={58} y={166 + index * 34} fontSize={28}>
                {line}
              </text>
            ))}
          {answer &&
            found.map((line, index) => (
              <text
                key={`${asked}-${line}`}
                x={304}
                y={answer.top + 6 + index * ROW}
                fontSize={phone ? 23 : 18.5}
                fontWeight={600}
                className="demo-late"
              >
                {line}
              </text>
            ))}
        </>
      }
      choices={QUESTIONS.map((item, index) => ({
        label: item.ask,
        box: [54, 118 + index * 74, 204, 56],
        pressed: index === asked,
        onClick: () => ask(index),
      }))}
    />
  )
}

function Fingers() {
  return (
    <>
      <path
        d="M-10 390V318q20-34 52-26l70 22q20 10 8 26-10 12-32 4l12 6q18 12 8 26-10 12-30 4l-8 10z"
        fill="#3f9f86"
        strokeWidth={5}
      />
      <path
        d="M50 330l38 14M44 352l36 14M90 318q8 4 8 12"
        fill="none"
        strokeWidth={3}
      />
      <path d="M-10 390V352q24 30 90 28l-8 10z" className="ink-shade" />
    </>
  )
}
