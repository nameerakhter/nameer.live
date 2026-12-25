import { useState } from 'react'

import { cue } from '../sound/cues'

import { DemoStage, Hotspot } from './demo-stage'
import { PAINT } from './paint'

const QUESTIONS = [
  {
    ask: 'How many tries?',
    found: [
      'You get 3 attempts.',
      'Your best score is',
      'the one that counts.',
    ],
    top: 124,
  },
  {
    ask: 'Who can apply?',
    found: [
      'Architecture graduates,',
      'and students who are',
      'in their final year.',
    ],
    top: 190,
  },
] as const

const LINES = [92, 124, 156, 190, 222, 254, 286]

export function BookDemo() {
  const [asked, setAsked] = useState<number>()
  const answer = asked === undefined ? undefined : QUESTIONS[asked]
  const hidden = answer ? [answer.top, answer.top + 32, answer.top + 64] : []

  function ask(index: number) {
    cue('page')
    setAsked(index)
  }

  return (
    <DemoStage
      hint={
        answer
          ? 'He read this first. A real PGETA answer, shortened.'
          : 'Ask the giant. He finds the line before he answers.'
      }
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
          {LINES.filter((line) => !hidden.includes(line)).map((line, index) => (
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
              d={`M296 ${answer.top - 21}l218-4 2 96-220 3z`}
              fill={PAINT.yellow}
              strokeWidth={0}
              className="demo-pop"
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
          <text x={58} y={92} fontSize={29} className="font-display">
            Ask him
          </text>
          {answer?.found.map((line, index) => (
            <text
              key={line}
              x={304}
              y={answer.top + 6 + index * 29}
              fontSize={18.5}
              fontWeight={600}
              className="demo-late"
            >
              {line}
            </text>
          ))}
        </>
      }
    >
      {QUESTIONS.map((item, index) => (
        <Hotspot
          key={item.ask}
          box={[54, 118 + index * 74, 204, 56]}
          pressed={index === asked}
          className="ink-choice"
          onClick={() => ask(index)}
        >
          {item.ask}
        </Hotspot>
      ))}
    </DemoStage>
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
