import { useState } from 'react'

import { cue } from '../sound/cues'

import { DemoStage, Hotspot } from './demo-stage'
import { PAINT } from './paint'

const PAGES = [
  {
    title: 'Delivery',
    line: 'Leaves the next morning',
    question: 'When will it ship?',
    answer: ['It leaves the', 'next morning.'],
  },
  {
    title: 'Returns',
    line: 'Send it back in 30 days',
    question: 'Can I return it?',
    answer: ['Yes, for up to', '30 days.'],
  },
  {
    title: 'Repairs',
    line: 'We mend soles for free',
    question: 'My sole broke!',
    answer: ['Send it in. We', 'mend it for free.'],
  },
] as const

const rowTop = (index: number) => 96 + index * 92

export function WebsiteDemo() {
  const [asked, setAsked] = useState<number>()
  const page = asked === undefined ? undefined : PAGES[asked]

  function ask(index: number) {
    cue('wings')
    setAsked(index)
  }

  return (
    <DemoStage
      hint={
        page
          ? `The bird found that on the ${page.title} page.`
          : 'A made-up shoe shop. Ask, and the bird reads its website.'
      }
      art={
        <>
          <rect width={560} height={390} fill="#8fd694" />
          <path d="M0 330q140-34 290-12t270-14v86H0z" fill="#58b27c" />
          <path
            d="M30 356l10-3M150 368l14-2M470 352l12 2M390 372l12-3"
            strokeWidth={2.5}
          />
          <path
            d="M22 26L290 20l4 344-272 4z"
            fill={PAINT.paper}
            strokeWidth={5}
          />
          <path
            d="M22 26L290 20l.8 44L22 68z"
            fill={PAINT.deep}
            strokeWidth={5}
          />
          <circle cx={42} cy={47} r={6} fill={PAINT.red} strokeWidth={2.5} />
          <circle cx={62} cy={46} r={6} fill={PAINT.yellow} strokeWidth={2.5} />
          <path d="M268 368l24 0-2-300-20 1z" className="ink-shade" />
          {PAGES.map((item, index) => (
            <path
              key={item.title}
              d={`M36 ${rowTop(index) - 14}l236-3v80l-236 2z`}
              fill={index === asked ? PAINT.yellow : PAINT.cream}
              strokeWidth={index === asked ? 4.5 : 3}
            />
          ))}
          {page && (
            <path
              key={asked}
              d="M326 28l214-8 6 92-150 8-34 38 4-36-36 0z"
              fill={PAINT.paper}
              strokeWidth={5}
              className="demo-pop"
            />
          )}
          <Bird asked={asked} />
        </>
      }
      words={
        <>
          <text
            x={82}
            y={54}
            fontSize={21}
            className="font-display"
            fill={PAINT.cream}
          >
            Your website
          </text>
          {PAGES.map((item, index) => (
            <g key={item.title}>
              <text
                x={48}
                y={rowTop(index) + 16}
                fontSize={25}
                className="font-display"
              >
                {item.title}
              </text>
              <text x={48} y={rowTop(index) + 46} fontSize={19}>
                {item.line}
              </text>
            </g>
          ))}
          {page?.answer.map((line, index) => (
            <text
              key={line}
              x={344}
              y={62 + index * 29}
              fontSize={23}
              fontWeight={600}
            >
              {line}
            </text>
          ))}
        </>
      }
    >
      {PAGES.map((item, index) => (
        <Hotspot
          key={item.question}
          box={[330, 208 + index * 58, 214, 48]}
          pressed={index === asked}
          className="ink-choice"
          onClick={() => ask(index)}
        >
          {item.question}
        </Hotspot>
      ))}
    </DemoStage>
  )
}

function Bird({ asked }: { asked: number | undefined }) {
  const [x, y] = asked === undefined ? [352, 132] : [254, rowTop(asked) - 2]

  return (
    <g className="demo-bird" style={{ transform: `translate(${x}px, ${y}px)` }}>
      <g key={asked} className="demo-flap">
        <path d="M34 26l30-12-8 20 10 8-28 0z" fill={PAINT.fur} />
        <path
          d="M-18 12q2-20 22-20 16 0 22 16l22 14q-6 20-30 18-26-2-28-22z"
          fill={PAINT.yellow}
        />
        <path d="M-17 8l-18 8 18 6z" fill={PAINT.coral} strokeWidth={3} />
        <path
          d="M8 20q14-12 34 2-12 20-26 14-8-4-8-16z"
          fill={PAINT.fur}
          strokeWidth={3}
        />
        <circle cx={-3} cy={6} r={2.5} fill={PAINT.ink} />
        <path d="M12 40l-2 12M24 40l1 12" strokeWidth={3} />
      </g>
    </g>
  )
}
