import { useState } from 'react'

import { type Cue, cue } from '../sound/cues'

import { DemoStage, InkLayer } from './demo-stage'
import { PAINT } from './paint'
import { usePhone } from './use-phone'

type Step = {
  title: string
  action: string
  hint: string
  phoneHint: string
  sound: Cue
}

const STEPS: readonly Step[] = [
  {
    title: 'A dog needs help',
    action: 'Take the photo',
    hint: 'You see a stray dog in the rain. Report it.',
    phoneHint: 'You see a stray dog in the rain. Report it.',
    sound: 'tick',
  },
  {
    title: 'Report sent',
    action: 'Accept as the team',
    hint: 'The photo and the place go to the rescue teams nearby.',
    phoneHint: 'The photo and place go to teams nearby.',
    sound: 'horn',
  },
  {
    title: 'Team on the way',
    action: 'Close the rescue',
    hint: 'You can follow the van until it reaches the dog.',
    phoneHint: 'Follow the van until it reaches the dog.',
    sound: 'whine',
  },
  {
    title: 'Rescue closed',
    action: 'Start again',
    hint: 'The team closes the report, and you get to know.',
    phoneHint: 'The team closes it, and you get to know.',
    sound: 'page',
  },
]

const PHONE_TOP = 46

export function RescueDemo() {
  const phone = usePhone()
  const [step, setStep] = useState(0)
  const { title, action, hint, phoneHint, sound } = STEPS[step]

  const barTop = phone ? PHONE_TOP - 9 : 0

  function next() {
    cue(sound)
    setStep((step + 1) % STEPS.length)
  }

  return (
    <DemoStage
      hint={phone ? phoneHint : hint}
      phoneTop={PHONE_TOP}
      art={
        <>
          <Street dry={step === 3} />
          <Dog happy={step >= 2} />
          {step === 1 && <SentPhoto pinDrop={phone ? 34 : 0} />}
          <g className="demo-van" data-step={step}>
            <Van top={phone ? 168 : 176} />
          </g>
          <g transform={`translate(0 ${barTop})`}>
            <path
              d="M14 14l532-4v52l-532 4z"
              fill={PAINT.cream}
              strokeWidth={4.5}
            />
            {STEPS.map((item, index) => (
              <circle
                key={item.title}
                cx={430 + index * 30}
                cy={37}
                r={9}
                fill={index <= step ? PAINT.red : PAINT.paper}
                strokeWidth={3}
              />
            ))}
          </g>
        </>
      }
      moving={
        <>
          {step < 3 && <Rain />}
          {step >= 2 && <Tail />}
          {step === 0 && <Viewfinder />}
        </>
      }
      words={
        <text x={34} y={47 + barTop} fontSize={28} className="font-display">
          {title}
        </text>
      }
      choices={[
        {
          label: action,
          box: [150, 322, 260, 56],
          className: 'bg-paper-lamp!',
          onClick: next,
        },
      ]}
    />
  )
}

function Street({ dry }: { dry: boolean }) {
  return (
    <>
      <rect width={560} height={390} fill={dry ? PAINT.sky : '#3f7fa8'} />
      {dry && <circle cx={470} cy={116} r={34} fill={PAINT.yellow} />}
      <path
        d="M-10 250V130h80v-24h70v44h70v-30h90v60h70v-40h80v30h120v80z"
        fill={dry ? PAINT.lavender : '#2c5a94'}
      />
      <path
        d="M20 156h16v20H20zM96 130h16v20H96zM230 144h16v20h-16zM262 144h16v20h-16zM410 166h16v20h-16zM500 190h16v20h-16z"
        fill={PAINT.lamp}
        strokeWidth={3}
      />
      <path d="M-10 240h580v160H-10z" fill={dry ? '#a8d86e' : '#2b7f8a'} />
      <path d="M-10 282h580v76H-10z" fill="#5a4a9c" />
      <path
        d="M20 322h50M130 322h50M240 322h50M350 322h50M460 322h50"
        stroke={PAINT.cream}
        strokeWidth={5}
      />
    </>
  )
}

function Dog({ happy }: { happy: boolean }) {
  return (
    <g transform="translate(400 150)">
      {!happy && <path d="M88 118q36 4 44-6-4 24-46 18z" fill={PAINT.fur} />}
      <path d="M34 60q40-4 56 40 10 30-2 36H26q-4-40 8-76z" fill={PAINT.fur} />
      <path d="M70 72q36 40 18 64H56q30-20 14-64z" className="ink-shade" />
      <path d="M30 88l-2 48h16l6-36" fill={PAINT.fur} />
      <path
        d="M-10 38q-2-12 14-12 4-22 28-22 28 0 30 26 2 34-30 34-12 0-20-8-20 0-22-18z"
        fill={PAINT.fur}
      />
      <path d="M46 6q26 2 24 38-14 6-20-10z" fill={PAINT.berry} />
      <circle cx={-6} cy={34} r={5} fill={PAINT.ink} />
      <path
        d={
          happy
            ? 'M14 24q5-6 10 0M4 48q10 8 20 0'
            : 'M20 24v3M14 14l10-3M4 50q8-5 16 0'
        }
        fill="none"
        strokeWidth={4}
      />
      <path
        d="M12 62q22 12 48-4l4 10q-28 18-56 4z"
        fill={PAINT.red}
        opacity={happy ? 1 : 0}
      />
    </g>
  )
}

function Rain() {
  return (
    <InkLayer className="demo-rain">
      <path
        d="M60 72l-14 46M150 90l-14 46M250 84l-14 46M340 100l-14 46M450 74l-14 46M530 130l-14 46M100 180l-14 46M210 190l-14 46M400 190l-14 46M500 160l-14 46M30 230l-14 46M300 210l-14 46"
        stroke="#cfe9f7"
        strokeWidth={3}
      />
    </InkLayer>
  )
}

function Tail() {
  return (
    <InkLayer className="demo-wag">
      <path
        transform="translate(400 150)"
        d="M88 110q34-10 34-44 14 40-22 58"
        fill={PAINT.fur}
      />
    </InkLayer>
  )
}

function Viewfinder() {
  return (
    <InkLayer className="demo-breathe">
      <Corners />
    </InkLayer>
  )
}

function SentPhoto({ pinDrop }: { pinDrop: number }) {
  return (
    <g className="demo-pop">
      <Corners />
      <g transform={`translate(0 ${pinDrop})`}>
        <path
          d="M320 180q-34-40-34-66a34 34 0 0 1 68 0q0 26-34 66z"
          fill={PAINT.red}
          strokeWidth={5}
        />
        <path
          d="M306 114l10 11 20-22"
          fill="none"
          stroke={PAINT.cream}
          strokeWidth={7}
        />
      </g>
    </g>
  )
}

function Corners() {
  return (
    <path
      d="M366 138v-30h30M534 138v-30h-30M366 270v30h30M534 270v30h-30"
      fill="none"
      stroke={PAINT.cream}
      strokeWidth={9}
    />
  )
}

function Van({ top }: { top: number }) {
  return (
    <g transform={`translate(0 ${top})`}>
      <path d="M4 14h152v112H4z" fill={PAINT.cream} strokeWidth={5} />
      <path d="M156 40h42l28 42v44h-70z" fill={PAINT.coral} strokeWidth={5} />
      <path d="M168 52h24l18 28h-42z" fill={PAINT.sky} />
      <path d="M4 102h222v24H4z" className="ink-shade" />
      <path
        d="M80 34v52M54 60h52"
        stroke={PAINT.red}
        strokeWidth={15}
        strokeLinecap="butt"
      />
      <path d="M170 28h22v12h-22z" fill={PAINT.red} />
      {[46, 184].map((x) => (
        <g key={x}>
          <circle cx={x} cy={128} r={22} fill={PAINT.ink} />
          <circle cx={x} cy={128} r={9} fill={PAINT.lavender} />
        </g>
      ))}
      <path d="M218 92h10v12h-10z" fill={PAINT.yellow} strokeWidth={3} />
    </g>
  )
}
