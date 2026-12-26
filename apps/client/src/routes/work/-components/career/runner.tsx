import { useCallback } from 'react'

import { START, postsAt } from './career-data'
import type { Mountain } from './mountain'
import { climb } from './sound/climb'
import { standAt } from './sound/height'
import { monthName, yearOf } from './time'

type RunnerProps = {
  mountain: Mountain
}

const FRAMES = 12
const REST = 160
const SCARF = 0.87

export function Runner({ mountain }: RunnerProps) {
  const { compact, height, tall, inset, cutBase, detour, at, now } = mountain
  const pace = tall * 0.13

  const follow = useCallback(
    (reader: HTMLDivElement | null) => {
      if (!reader) return
      const figure = reader.querySelector<HTMLElement>('[data-figure]')!
      const date = reader.querySelector<HTMLElement>('[data-date]')!
      const place = reader.querySelector<HTMLElement>('[data-job]')!
      const reach = [0]
      for (let depth = 6; depth <= height; depth += 6)
        reach.push(
          reach[reach.length - 1] +
            Math.hypot(6, detour(depth) - detour(depth - 6)),
        )
      let last = -1
      let facing = 1
      let foot = 0
      let request = 0
      let rest = 0

      const step = () => {
        request = 0
        const depth = Math.min(
          height,
          Math.max(
            0,
            reader.getBoundingClientRect().top -
              reader.parentElement!.getBoundingClientRect().top,
          ),
        )
        if (Math.abs(depth - last) < 0.5) return
        const x = detour(depth)
        const down = last >= 0 && depth < last ? -1 : 1
        const heading = (detour(depth + 4) - detour(depth - 4)) * down
        const room = cutBase(depth) + inset - x > tall * SCARF
        const arriving = depth > height - tall * 2
        if (compact && (!room || arriving)) facing = 1
        else if (last >= 0 && Math.abs(heading) > 0.8)
          facing = Math.sign(heading)
        const walked = reach[Math.min(reach.length - 1, Math.round(depth / 6))]
        const frame = Math.floor(walked / pace)
        figure.style.transform = `translateX(${x.toFixed(1)}px) scaleX(${facing})`
        if (last >= 0) {
          figure.dataset.walking = ''
          figure.style.setProperty('--frame', String(frame % FRAMES))
          window.clearTimeout(rest)
          rest = window.setTimeout(() => delete figure.dataset.walking, REST)
          if (Math.floor(frame / 6) !== foot) climb.cue('step')
          foot = Math.floor(frame / 6)
        }
        last = depth
        const moment = Math.max(START, at(depth) - 0.0001)
        standAt(moment)
        date.textContent = `${monthName(moment)} ${yearOf(moment)}`
        place.textContent = postsAt(moment, now)
          .map((post) => post.place)
          .join(' and ')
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
    [at, compact, cutBase, detour, height, inset, now, pace, tall],
  )

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-0 z-10"
      style={{ height }}
    >
      <div ref={follow} className="sticky top-[58svh] h-0">
        <div
          data-figure
          className="climb-runner absolute left-0"
          style={{ '--tall': `${tall}px` }}
        />
        <div className="climb-reading absolute left-0">
          <span data-date className="font-display block md:whitespace-nowrap" />
          <span data-job className="block leading-tight max-md:hidden" />
        </div>
      </div>
    </div>
  )
}
