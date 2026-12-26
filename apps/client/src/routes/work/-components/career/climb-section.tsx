import { Link } from '@tanstack/react-router'
import { useCallback, useRef, useState } from 'react'

import { Camps } from './camps'
import {
  FINDS,
  type FindId,
  POSTS,
  START,
  endOfPost,
  findById,
  findsOf,
} from './career-data'
import { Clouds } from './clouds'
import { FindButton, SurfaceFind } from './find-button'
import { FindDialog } from './find-dialog'
import { Fossils } from './fossils'
import { Landscape } from './landscape'
import { createMountain } from './mountain'
import { Crest, Peak } from './peak'
import { PostHeading, PostLayer } from './post-layer'
import { Rock } from './rock'
import { Ruler } from './ruler'
import { Runner } from './runner'
import { climb } from './sound/climb'
import { momentOf, startOf, today } from './time'
import { Trail } from './trail'
import { useViewport } from './use-viewport'

import './climb.css'
import './machines/machines.css'

declare module 'react' {
  interface CSSProperties {
    '--tall'?: string
    '--at'?: number
    '--rock'?: string
  }
}

type ClimbSectionProps = {
  open: string | undefined
  onOpen: (id: FindId) => void
  onStep: (id: FindId) => void
  onClose: () => void
}

const [CURRENT, ...EARLIER] = POSTS
const FIRST_DAY = new Date(2026, 11, 25)

export function ClimbSection({
  open,
  onOpen,
  onStep,
  onClose,
}: ClimbSectionProps) {
  const [date] = useState(() => new Date(Math.max(Date.now(), +FIRST_DAY)))
  const { width, rem } = useViewport()
  const [size, setSize] = useState({ sky: 810, block: 370 })
  const measure = useCallback((sky: HTMLElement | null) => {
    const block = sky?.querySelector<HTMLElement>('[data-block]')
    if (!sky || !block) return
    const read = () =>
      setSize({ sky: sky.offsetHeight, block: block.offsetHeight })
    read()
    const observer = new ResizeObserver(read)
    observer.observe(sky)
    observer.observe(block)
    return () => observer.disconnect()
  }, [])
  const foot = useRef<HTMLElement>(null)
  const now = momentOf(date)
  const mountain = createMountain(width, rem, now)
  const { height, cut, inset, phone, y } = mountain
  const found = findById(open)
  const loose = FINDS.filter((find) => !find.post)

  function step(direction: 1 | -1) {
    if (!found) return
    climb.cue('page')
    const next = FINDS.indexOf(found) + direction + FINDS.length
    onStep(FINDS[next % FINDS.length].id)
  }

  return (
    <section
      id="career"
      aria-labelledby="climb-title"
      className="climb relative"
    >
      <header ref={measure} className="climb-sky relative">
        <Peak
          mountain={mountain}
          tall={phone ? 60 : Math.max(size.block + 60, size.sky - 65)}
          block={size.block}
        />
        <div className="climb-top relative">
          <div className="climb-intro">
            <h2 id="climb-title" className="work-name font-display">
              The climb
            </h2>
            <p className="mt-3 max-w-[36ch] text-pretty text-lg/snug font-medium md:mt-5 md:text-xl/snug">
              My career as a mountain, cut open. Height is time, and every month
              is the same height. The white peak is blank because it has not
              happened yet.
            </p>
            <nav aria-label="Jobs" className="mt-3 md:mt-4">
              <ul className="grid grid-cols-2 gap-x-5 font-semibold md:flex md:flex-wrap md:gap-y-1">
                {EARLIER.map((post) => (
                  <li key={post.id}>
                    <a
                      href={`#climb-${post.id}`}
                      onClick={() => climb.cue('cloth')}
                      className="ink-link max-md:inline-flex max-md:min-h-11 max-md:items-center"
                    >
                      {post.place}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <button
              type="button"
              className="work-button mt-4 md:mt-5"
              onClick={() => {
                climb.cue('cloth')
                foot.current?.scrollIntoView({ behavior: pace() })
              }}
            >
              Start at the foot
            </button>
          </div>
          <article
            id={`climb-${CURRENT.id}`}
            aria-labelledby={`climb-${CURRENT.id}-title`}
            className="climb-now relative"
          >
            {phone && <Crest width={width} />}
            <div data-block>
              <PostHeading post={CURRENT} />
              <ul className="climb-camp">
                {findsOf(CURRENT.id).map((find) => (
                  <li key={find.id}>
                    <SurfaceFind find={find} onOpen={onOpen} />
                  </li>
                ))}
              </ul>
            </div>
          </article>
        </div>
      </header>
      <div className="climb-body relative" style={{ height }}>
        <svg
          aria-hidden
          width={width}
          height={height}
          className="climb-land absolute inset-0 overflow-hidden"
        >
          <Landscape mountain={mountain} />
          <Trail mountain={mountain} />
          <Camps mountain={mountain} />
          <Rock mountain={mountain} posts={POSTS} />
          <Fossils mountain={mountain} />
          <Ruler mountain={mountain} posts={POSTS} />
        </svg>
        <Clouds mountain={mountain} />
        <p
          className="absolute pr-4 max-md:text-pretty text-[15px]/snug font-medium md:text-lg/snug"
          style={{ left: cut + inset, top: phone ? 14 : 16 }}
        >
          Today, {today(date)}. {phone ? <br /> : null}
          Taxida is {days(date)} days thick so far.
        </p>
        {EARLIER.map((post) => {
          const top = y(endOfPost(post, now))
          const bottom = y(startOf(post.start))
          if (post.id === 'upes')
            return (
              <article
                key={post.id}
                id={`climb-${post.id}`}
                aria-labelledby={`climb-${post.id}-title`}
                className="climb-layer absolute flex flex-col justify-center pr-5"
                style={{
                  left: cut + inset,
                  top: y(startOf('2024-01')),
                  height: y(startOf('2023-09')) - y(startOf('2024-01')),
                }}
              >
                <PostHeading post={post} />
              </article>
            )
          return (
            <PostLayer
              key={post.id}
              post={post}
              mountain={mountain}
              top={top}
              bottom={bottom}
              onOpen={onOpen}
            />
          )
        })}
        <p
          className="absolute max-w-[34ch] pr-5 max-md:text-pretty text-[15px]/snug font-medium md:text-lg/snug"
          style={{
            left: cut + inset,
            top: y(startOf('2023-06')) + 24,
          }}
        >
          Below this point: {startOf('2023-06') - START}
          {'\u00a0'}months of study before the first internship.
        </p>
        <Runner mountain={mountain} />
      </div>
      <footer ref={foot} className="climb-foot relative">
        <div>
          <h3 className="font-display max-md:text-balance text-[1.6rem]/tight md:text-[2.6rem]/tight">
            Two projects of my own
          </h3>
          <p className="mt-1.5 max-w-[38ch] text-[15px]/snug md:text-lg/snug">
            I made these beside the jobs, so they sit outside the time scale.
          </p>
          <button
            type="button"
            className="work-button mt-4 bg-paper-cream"
            onClick={(event) => {
              climb.cue('cloth')
              event.currentTarget
                .closest('section')
                ?.scrollIntoView({ behavior: pace() })
            }}
          >
            Back to today
          </button>
        </div>
        <ul className="grid flex-1 gap-x-8 gap-y-6 md:grid-cols-2">
          {loose.map((find) => (
            <li key={find.id}>
              <FindButton find={find} onOpen={onOpen} />
            </li>
          ))}
        </ul>
      </footer>
      <p className="relative -mt-8 bg-paper-lamp px-4 pb-8 text-lg/snug md:-mt-10 md:px-7 md:pb-10 md:text-xl/snug">
        Want to talk?{' '}
        <Link
          to="/"
          hash="contact"
          className="ink-link inline-block py-2.5 font-semibold"
        >
          Write to me
        </Link>
      </p>
      {found && <FindDialog find={found} onClose={onClose} onStep={step} />}
    </section>
  )
}

const days = (date: Date) =>
  Math.floor((+date - +new Date(2026, 11, 1)) / 86_400_000) + 1

const pace = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ? 'auto'
    : 'smooth'
