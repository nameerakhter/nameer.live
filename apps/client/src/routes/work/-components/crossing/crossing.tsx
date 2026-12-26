import { useCallback, useMemo, useState } from 'react'

import { Caption } from '../../../-components/caption'
import { clamp } from '../../../-components/story/math'
import { Cloud } from '../career/clouds'
import { climb } from '../career/sound/climb'
import { approach } from '../career/sound/height'
import { useViewport } from '../career/use-viewport'

import { Scene } from './scene'
import { type Way, createWay } from './way'

import './crossing.css'

const FRAMES = 12
const REST = 160
const RESTING_PLACE = 0.42
const HEADER = 72

export function Crossing() {
  const { width } = useViewport()
  const [height, setHeight] = useState(560)
  const measure = useCallback((picture: HTMLElement | null) => {
    if (!picture) return
    const observer = new ResizeObserver(() => setHeight(picture.offsetHeight))
    setHeight(picture.offsetHeight)
    observer.observe(picture)
    return () => observer.disconnect()
  }, [])
  const way = useMemo(() => createWay(width, height), [width, height])
  const size = way.tall ? 92 : Math.min(160, height * 0.27, width * 0.14)

  const follow = useCallback(
    (figure: HTMLDivElement | null) => {
      if (!figure) return
      const pace = size * 0.13
      let last = -1
      let foot = 0
      let request = 0
      let rest = 0

      const stand = (share: number) => {
        const spot = way.at(share)
        figure.style.transform = `translate(${spot.x.toFixed(1)}px, ${spot.y.toFixed(1)}px) scale(${(spot.size * spot.facing).toFixed(3)}, ${spot.size.toFixed(3)})`
        return spot
      }
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        stand(RESTING_PLACE)
        return
      }

      const step = () => {
        request = 0
        const { top } = figure.parentElement!.getBoundingClientRect()
        const { start, end } = walk(way, size, width, height)
        const share = clamp((start - top) / (start - end))
        if (share === last) return
        const spot = stand(share)
        approach(share)
        if (last >= 0) {
          const frame = Math.floor(spot.walked / pace)
          figure.dataset.walking = ''
          figure.style.setProperty('--frame', String(frame % FRAMES))
          window.clearTimeout(rest)
          rest = window.setTimeout(() => delete figure.dataset.walking, REST)
          if (Math.floor(frame / 6) !== foot)
            climb.cue('step', { level: 0.35 + spot.size * 0.65 })
          foot = Math.floor(frame / 6)
        }
        last = share
      }
      const queue = () => {
        request ||= window.requestAnimationFrame(step)
      }
      step()
      window.addEventListener('scroll', queue, { passive: true })
      return () => {
        window.removeEventListener('scroll', queue)
        window.cancelAnimationFrame(request)
        window.clearTimeout(rest)
        delete figure.dataset.walking
      }
    },
    [height, size, way, width],
  )

  return (
    <div className="relative z-1">
      <div className="crossing relative">
        <div className="crossing-gutter absolute" />
        <div ref={measure} className="crossing-picture absolute">
          <Scene width={width} height={height} way={way} />
          <div
            aria-hidden
            className="crossing-dog absolute"
            style={{ '--tall': `${size}px` }}
          />
          <div
            ref={follow}
            aria-hidden
            className="climb-runner crossing-runner absolute top-0 left-0"
            style={{ '--tall': `${size}px` }}
          />
          <div className="crossing-words absolute">
            <Caption>
              <p>
                The last letter goes up the mountain. The mountain is my career,
                with one layer for each job.
              </p>
            </Caption>
          </div>
        </div>
      </div>
      <svg
        aria-hidden
        viewBox="-10 -10 260 120"
        className="climb-cloud crossing-cloud absolute"
      >
        <Cloud seed={18} />
      </svg>
    </div>
  )
}

function walk(way: Way, size: number, width: number, height: number) {
  const screen = window.innerHeight
  if (width >= 1024)
    return { start: screen * 0.58, end: screen * 0.58 - height }
  const last = way.at(1)
  return {
    start: screen * 0.94 - way.at(0).y,
    end: Math.max(screen * 0.28, HEADER + size * last.size) - last.y,
  }
}
