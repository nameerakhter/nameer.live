import { Link } from '@tanstack/react-router'

import type { CareerSearch } from './career-search'
import { railway } from './sound/railway'
import {
  type Section,
  NOW,
  OPEN_TRACK,
  SECTIONS,
  dateName,
  yearAndMonth,
} from './timeline'

const AHEAD = 4
const END = NOW + AHEAD
const MAIN = 46
const SIDE = 82
const TURN = 0.9

const MONTHS = Array.from({ length: Math.ceil(NOW) }, (_, month) => month)
const YEARS = MONTHS.filter((month) => yearAndMonth(month).month === 0)
const SPACE = { vectorEffect: 'non-scaling-stroke' } as const

type LineMapProps = {
  view: CareerSearch['view']
  active?: string
  names: 'below' | 'split'
  years?: boolean
  marker?: boolean
}

export function LineMap({ view, active, names, years, marker }: LineMapProps) {
  return (
    <nav
      aria-label="Career line, drawn to scale"
      className="line-map"
      data-names={names}
    >
      <div className="line-map-track">
        <svg
          viewBox={`0 0 ${END} 100`}
          preserveAspectRatio="none"
          aria-hidden
          className="absolute inset-0 size-full overflow-visible"
          fill="none"
          stroke="currentColor"
        >
          {MONTHS.map((month) => (
            <path
              key={month}
              {...SPACE}
              strokeWidth={YEARS.includes(month) ? 2.5 : 1.25}
              d={`M${month} ${YEARS.includes(month) ? 2 : 18}V${MAIN}`}
            />
          ))}
          {OPEN_TRACK.map(({ from, to }) => (
            <path
              key={from}
              {...SPACE}
              strokeWidth={3}
              d={`M${from} ${MAIN}H${to}`}
            />
          ))}
          <path
            {...SPACE}
            strokeWidth={3}
            strokeDasharray="3 6"
            d={`M${NOW} ${MAIN}H${END}`}
          />
          {SECTIONS.map((section) => (
            <g key={section.job.id} className="line-map-piece">
              <path {...SPACE} strokeWidth={12} d={shape(section)} />
              <path
                {...SPACE}
                strokeWidth={7}
                d={shape(section)}
                style={{ stroke: hex(section.job.ballast) }}
              />
            </g>
          ))}
        </svg>
        {years &&
          YEARS.map((month) => (
            <span
              key={month}
              className="absolute bottom-full -translate-x-1/2 font-display text-sm md:text-lg"
              style={{ left: percent(month) }}
            >
              {yearAndMonth(month).year}
            </span>
          ))}
        {SECTIONS.map((section, index) => (
          <Link
            key={section.job.id}
            to="/work"
            search={{ view }}
            hash={section.job.id}
            onClick={() => railway.cue('points')}
            aria-current={active === section.job.id ? 'step' : undefined}
            data-side={section.side}
            data-row={index % 2}
            data-last={section.to === NOW}
            className="line-map-stop"
            style={{
              left: percent(section.from),
              width: percent(
                (section.to === NOW ? END : section.to) - section.from,
              ),
            }}
          >
            <span>{section.job.place}</span>
          </Link>
        ))}
        {marker && (
          <span aria-hidden className="line-map-marker">
            <span />
          </span>
        )}
      </div>
    </nav>
  )
}

export const markerAt = (month: number) => percent(month)

export const markerDate = (month: number) => dateName(month)

function shape({ from, to, side }: Section) {
  if (!side) return `M${from} ${MAIN}H${to}`
  return `M${from} ${MAIN}L${from + TURN} ${SIDE}H${to - TURN}L${to} ${MAIN}`
}

const percent = (months: number) => `${((months / END) * 100).toFixed(3)}%`

const hex = (color: number) => `#${color.toString(16).padStart(6, '0')}`
