import { Link } from '@tanstack/react-router'
import { useRef, useState } from 'react'

import { Caption } from '../../../-components/caption'

import { LEGS, SCREENS } from './journey'
import { LineMap, markerAt, markerDate } from './line-map'
import type { RidePlace } from './ride/player'
import { railway } from './sound/railway'
import { JobTicket, WagonTicket } from './ticket'
import { SECTIONS } from './timeline'

import { useMountEffect } from '@/hooks/use-mount-effect'

type RideSectionProps = {
  still: boolean
  onFail: () => void
}

export function RideSection({ still, onFail }: RideSectionProps) {
  const section = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [live, setLive] = useState(false)
  const [active, setActive] = useState(0)
  const leg = LEGS[active]

  function move({ month, leg: index }: RidePlace) {
    const element = section.current
    if (!element) return
    element.style.setProperty('--at', markerAt(month))
    element.style.setProperty('--date', `"${markerDate(month)}"`)
    setActive(index)
  }

  useMountEffect(function playRide() {
    if (!canvas.current || !section.current) return
    const elements = { canvas: canvas.current, section: section.current }
    let stopped = false
    let stop = () => {}
    const start = async () => {
      const [{ RidePlayer }, { loadBoardFonts }] = await Promise.all([
        import('./ride/player'),
        import('./ride/fonts'),
      ])
      await loadBoardFonts()
      if (stopped) return
      const player = new RidePlayer({
        ...elements,
        still,
        onReady: () => setLive(true),
        onLost: onFail,
        onMove: move,
      })
      stop = () => player.dispose()
    }
    start().catch(() => {
      if (!stopped) onFail()
    })
    return () => {
      stopped = true
      stop()
    }
  })

  function showStop(index: number) {
    if (index === active || !section.current) return
    const { top, height } = section.current.getBoundingClientRect()
    window.scrollBy(0, top + anchor(index) * height)
  }

  return (
    <section
      ref={section}
      aria-labelledby="career-title"
      className="ride relative"
      style={{ height: `${(SCREENS + 1) * 100}svh` }}
    >
      {LEGS.map(
        (stop, index) =>
          (stop.ticket || stop.id === 'today') && (
            <span
              key={stop.id}
              id={stop.id}
              className="absolute"
              style={{ top: `${anchor(index) * 100}%` }}
            />
          ),
      )}
      <div className="sticky top-0 h-lvh overflow-hidden">
        <picture>
          <source
            srcSet="/story/ride-tall.webp"
            media="(max-aspect-ratio: 1/1)"
          />
          <img
            src="/story/ride.webp"
            alt="A small blue hill train beside a yellow station board"
            className="absolute inset-0 size-full object-cover"
          />
        </picture>
        <canvas
          ref={canvas}
          aria-hidden
          className={`absolute inset-0 size-full transition-opacity duration-500 ${live ? 'opacity-100' : 'opacity-0'}`}
        />
        <div className="absolute inset-x-0 top-0 h-svh">
          <div data-shown={leg.id === 'start'} className="ride-card ride-title">
            <Caption className="relative md:px-8 md:py-6">
              <h2
                id="career-title"
                className="font-display text-4xl/tight md:text-6xl/tight"
              >
                The career line
              </h2>
              <p className="mt-2 text-base/snug md:mt-3 md:text-lg/normal">
                From November 2020 to today on one hill railway. One month is
                always the same length of track, so jobs that overlapped run
                side by side. Each place adds a wagon with what I built there.
              </p>
              <p className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 md:mt-5">
                <Link
                  to="/work"
                  search={{ view: 'timetable' }}
                  onClick={() => railway.cue('pages')}
                  className="ink-button"
                >
                  Read the timetable
                </Link>
                <span className="font-semibold">or scroll to ride</span>
              </p>
            </Caption>
          </div>
          {LEGS.map(
            (stop, index) =>
              stop.section &&
              stop.ticket && (
                <article
                  key={stop.id}
                  data-shown={index === active}
                  className="ride-card"
                  onFocus={() => showStop(index)}
                >
                  {stop.wagon ? (
                    <WagonTicket section={stop.section} wagon={stop.wagon} />
                  ) : (
                    <JobTicket section={stop.section} />
                  )}
                </article>
              ),
          )}
          <div data-shown={leg.id === 'today'} className="ride-card">
            <div className="ticket">
              <span
                aria-hidden
                className="ticket-paper ink-box bg-paper-cream"
              />
              <h3 className="ticket-head font-display text-3xl/tight md:text-[2.6rem]/tight">
                Today
              </h3>
              <p className="ticket-body mt-2 text-[15px]/snug md:text-lg/normal">
                The rails stop at today’s date, and the land ahead is not
                painted yet. The full train carries {wagons} loads, and the
                newest wagon is still being loaded.
              </p>
              <ul className="ticket-link mt-3 flex flex-wrap gap-x-5 gap-y-1 font-semibold">
                <li>
                  <Link
                    to="/work"
                    search={{ view: 'timetable' }}
                    onClick={() => railway.cue('pages')}
                    className="ink-link inline-block py-1"
                  >
                    Read it as a timetable
                  </Link>
                </li>
                <li>
                  <Link
                    to="/"
                    hash="contact"
                    className="ink-link inline-block py-1"
                  >
                    Write to me
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <Caption className="ride-map absolute inset-x-3 md:inset-x-6">
            <nav
              aria-label="Career line, drawn to scale"
              className="flex items-center gap-4 md:gap-8"
            >
              <LineMap
                view="ride"
                names="below"
                active={leg.section?.job.id}
                marker
              />
              <Link
                to="/work"
                search={{ view: 'timetable' }}
                onClick={() => railway.cue('pages')}
                hash={leg.section?.job.id}
                className="ink-link shrink-0 py-2 font-semibold"
              >
                Timetable
              </Link>
            </nav>
          </Caption>
        </div>
      </div>
    </section>
  )
}

const wagons = SECTIONS.flatMap(({ job }) => job.wagons).length

const anchor = (index: number) =>
  (LEGS[index].start + LEGS[index].screens * 0.5) / (SCREENS + 1)
