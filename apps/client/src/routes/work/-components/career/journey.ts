import type { Wagon } from './career-data'
import { type Section, NOW, OPEN_TRACK, sectionOf } from './timeline'

export type View = {
  along: number
  lift: number
  yaw: number
  pitch: number
  distance: number
}

export type Stop = {
  id: string
  screens: number
  to: number
  view: View
  section?: Section
  wagon?: Wagon
  ticket: boolean
}

export type Leg = Stop & { start: number; end: number; from: number }

const TRAIN: View = {
  along: -5,
  lift: 2.6,
  yaw: 0.42,
  pitch: 0.2,
  distance: 32,
}
const WIDE: View = { along: 3, lift: 9, yaw: 0.6, pitch: 0.15, distance: 66 }
const SHELF: View = {
  along: 0,
  lift: 3.4,
  yaw: 0.18,
  pitch: 0.12,
  distance: 24,
}

const degree = sectionOf('upes')
const plutosone = sectionOf('plutosone')
const roorkee = sectionOf('iit-roorkee')
const prodios = sectionOf('prodios-labs')
const taxida = sectionOf('taxida')
const [gap] = OPEN_TRACK

const TOUR_FROM = prodios.from + 6.2
const TOUR_TO = prodios.to - 1.6

const STOPS: readonly Stop[] = [
  {
    id: 'start',
    screens: 0.9,
    to: 0.5,
    view: { ...TRAIN, along: 1, yaw: 0.5, distance: 36, lift: 4.4 },
    ticket: false,
  },
  { ...stopFor(degree), screens: 1.3, to: 3, view: { ...TRAIN, along: -3 } },
  {
    id: 'years',
    screens: 2.7,
    to: plutosone.from - 0.4,
    view: WIDE,
    ticket: false,
  },
  {
    ...stopFor(plutosone),
    screens: 1.7,
    to: plutosone.to + 0.4,
    view: {
      ...TRAIN,
      along: -4,
      yaw: 0.36,
      distance: 34,
      lift: 3.6,
      pitch: 0.22,
    },
  },
  {
    id: 'between',
    screens: 0.6,
    to: roorkee.from - 0.2,
    view: { ...WIDE, distance: 60 },
    ticket: false,
  },
  {
    ...stopFor(roorkee),
    screens: 2,
    to: roorkee.to - 0.2,
    view: {
      ...TRAIN,
      along: -5,
      yaw: 0.36,
      distance: 36,
      lift: 3.6,
      pitch: 0.22,
    },
  },
  {
    id: 'bridge',
    screens: 1.2,
    to: gap ? gap.to - 0.1 : prodios.from,
    view: { along: -8, lift: -4, yaw: 0.34, pitch: 0.07, distance: 82 },
    ticket: false,
  },
  {
    ...stopFor(prodios),
    screens: 1.6,
    to: TOUR_FROM,
    view: { ...TRAIN, along: 2, distance: 40, lift: 4, pitch: 0.24 },
  },
  ...prodios.job.wagons.map(
    (wagon, i, all): Stop => ({
      id: wagon.id,
      screens: 0.9,
      to: TOUR_FROM + ((TOUR_TO - TOUR_FROM) * (i + 1)) / all.length,
      view: SHELF,
      section: prodios,
      wagon,
      ticket: true,
    }),
  ),
  {
    id: 'whole',
    screens: 1.1,
    to: taxida.from - 0.05,
    view: { along: -33, lift: 7, yaw: 0.36, pitch: 0.09, distance: 84 },
    ticket: false,
  },
  {
    ...stopFor(taxida),
    screens: 1.6,
    to: NOW - 0.12,
    view: {
      ...TRAIN,
      along: -1.8,
      yaw: 0.06,
      distance: 37,
      lift: 3.4,
      pitch: 0.24,
    },
  },
  {
    id: 'today',
    screens: 0.9,
    to: NOW,
    view: { along: 4, lift: 4.5, yaw: -0.3, pitch: 0.15, distance: 46 },
    ticket: false,
  },
]

export const LEGS: readonly Leg[] = STOPS.reduce<Leg[]>((legs, stop) => {
  const last = legs[legs.length - 1]
  const start = last?.end ?? 0
  return [
    ...legs,
    { ...stop, start, end: start + stop.screens, from: last?.to ?? 0 },
  ]
}, [])

export const SCREENS = LEGS[LEGS.length - 1].end

const KNOTS = [
  { at: 0, month: 0 },
  ...LEGS.map((leg) => ({ at: leg.end, month: leg.to })),
]
const SLOPES = slopes()

export function monthAt(screen: number) {
  const at = Math.min(SCREENS, Math.max(0, screen))
  const i = Math.min(
    KNOTS.length - 2,
    Math.max(0, KNOTS.findIndex((knot) => knot.at >= at) - 1),
  )
  const a = KNOTS[i]
  const b = KNOTS[i + 1]
  const h = b.at - a.at
  const t = (at - a.at) / h
  const t2 = t * t
  const t3 = t2 * t
  return (
    (2 * t3 - 3 * t2 + 1) * a.month +
    (t3 - 2 * t2 + t) * h * SLOPES[i] +
    (3 * t2 - 2 * t3) * b.month +
    (t3 - t2) * h * SLOPES[i + 1]
  )
}

export function legAt(screen: number) {
  const index = LEGS.findIndex((leg) => screen < leg.end)
  return index < 0 ? LEGS.length - 1 : index
}

function stopFor(section: Section) {
  return { id: section.job.id, section, ticket: true }
}

function slopes() {
  const rise = KNOTS.slice(1).map(
    (knot, i) => (knot.month - KNOTS[i].month) / (knot.at - KNOTS[i].at),
  )
  return KNOTS.map((_, i) => {
    const before = rise[i - 1]
    const after = rise[i]
    if (before === undefined || after === undefined) return 0
    if (before + after === 0) return 0
    return (2 * before * after) / (before + after)
  })
}
