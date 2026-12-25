import { smooth } from '../../../../-components/story/math'
import type { Wagon } from '../career-data'
import { type Section, NOW, OPEN_TRACK, SECTIONS } from '../timeline'

import { MONTH } from './line'

export const WAGON = 6.4
export const LOCO = 7.4
export const RAMP = 9
export const SIDE = 6

export type Siding = {
  from: number
  to: number
  loop: boolean
  section: Section
  stand: number
}

export type Car = {
  wagon: Wagon
  section: Section
  slot: number
  siding?: Siding
  wait: number
}

const FIRST = SECTIONS.reduce((a, b) => (a.from <= b.from ? a : b))

export const LINE_END = NOW * MONTH

export const SIDINGS: readonly Siding[] = SECTIONS.filter(
  (section) => section !== FIRST,
).map((section) => {
  const from = section.from * MONTH
  const rake = section.job.wagons.length * WAGON
  if (section.side)
    return {
      from,
      to: section.to * MONTH,
      loop: true,
      section,
      stand: from + RAMP + rake,
    }
  const open = OPEN_TRACK.some((gap) => gap.to === section.from)
  const start = open ? from : from - RAMP - 1
  return {
    from: start,
    to: from + RAMP + rake + 2 + RAMP,
    loop: false,
    section,
    stand: Math.min(LINE_END - 0.4, from + RAMP + rake),
  }
})

export const CARS: readonly Car[] = SECTIONS.flatMap((section) =>
  section.job.wagons.map((wagon, place) => ({ section, wagon, place })),
).map(({ section, wagon, place }, i) => {
  const siding = SIDINGS.find((entry) => entry.section === section)
  return {
    wagon,
    section,
    slot: LOCO + i * WAGON,
    siding,
    wait: siding ? siding.stand - place * WAGON : -Infinity,
  }
})

export function sidingOffset({ from, to }: Siding, distance: number) {
  return (
    SIDE *
    smooth(from, from + RAMP, distance) *
    (1 - smooth(to - RAMP, to, distance))
  )
}

export function frontOf(car: Car, train: number) {
  const { siding, slot, wait } = car
  if (!siding?.loop) return Math.max(wait, train - slot)
  if (train <= wait) return wait
  const joined = siding.to - RAMP + slot - 1
  return train - slot * smooth(wait, joined, train)
}
