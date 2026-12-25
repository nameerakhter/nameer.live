import type { FindId } from '../career-data'

import { climb } from './climb'
import { type Beat, type Work, WORKS } from './works'

const LOUD_FOR = 10
const FADE = 25
const REST = 0.4

type Clock = () => number | undefined

export function playMachine(id: FindId, element: HTMLElement) {
  const { beats = [], hum } = WORKS[id]
  let clocks: { beat: Beat; clock: Clock; last?: number }[] = []
  let mover: Clock | undefined
  let start = 0

  const begin = (now: number) => {
    if (!element.getAnimations({ subtree: true }).length) return
    start = now
    clocks = beats.flatMap((beat) =>
      clocksOf(element, beat.part).map((clock) => ({ beat, clock })),
    )
    if (hum?.part) mover = clocksOf(element, hum.part)[0]
    tick(now)
  }

  const tick = (now: number) => {
    request = window.requestAnimationFrame(tick)
    const age = (now - start) / 1000
    const tired = Math.min(1, Math.max(0, (age - LOUD_FOR) / FADE))
    const loud = 1 - (1 - REST) * tired
    for (const entry of clocks) {
      const { beat, clock, last } = entry
      const time = clock()
      entry.last = time
      if (time === undefined || last === undefined) continue
      if (strikes(beat, last, time))
        climb.cue(beat.cue, {
          level: (beat.level ?? 1) * loud,
          rate: beat.rate,
        })
    }
    if (hum)
      climb.run(hum.name, hum.amount * loud * moving(hum, mover), hum.rate)
  }

  let request = window.requestAnimationFrame(begin)
  return () => window.cancelAnimationFrame(request)
}

function strikes({ at }: Beat, last: number, time: number) {
  const cycle = Math.max(...at) > 1 ? 2 : 1
  return at.some(
    (mark) =>
      time >= mark &&
      Math.floor((time - mark) / cycle) > Math.floor((last - mark) / cycle),
  )
}

function clocksOf(element: HTMLElement, part: string): Clock[] {
  const drawing = element.querySelector('g')
  return [...(drawing?.querySelectorAll(part) ?? [])].flatMap((piece) => {
    const [animation] = piece.getAnimations()
    const timing = animation?.effect?.getTiming()
    if (!timing) return []
    const { delay = 0, duration } = timing
    return () =>
      animation.currentTime === null
        ? undefined
        : (Number(animation.currentTime) - delay) / Number(duration)
  })
}

function moving({ moves }: NonNullable<Work['hum']>, clock: Clock | undefined) {
  if (!moves) return 1
  const time = clock?.()
  if (time === undefined) return 0
  const phase = Math.max(...moves.flat()) > 1 ? time % 2 : time % 1
  return moves.some(([from, to]) => phase >= from && phase < to) ? 1 : 0
}
