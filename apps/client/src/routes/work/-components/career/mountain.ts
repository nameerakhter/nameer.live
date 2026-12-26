import { START } from './career-data'
import { type Point, drift, rough } from './ink'
import { type Month, endOf, startOf } from './time'

export type Mountain = ReturnType<typeof createMountain>

const DETOURS: readonly (readonly [Month, Month])[] = [
  ['2023-06', '2023-08'],
  ['2024-01', '2024-08'],
]

export const CAMP_STARTS = {
  prodios: '2025-01',
  roorkee: '2024-01',
  plutos: '2023-06',
} as const

export function createMountain(width: number, rem: number, now: number) {
  const phone = width < 768
  const month = Math.round(rem * (phone ? 6 : 5.25))
  const compact = width < 1024
  const height = (now - START) * month
  const tall = phone ? Math.min(82, Math.max(62, width * 0.17)) : 148
  const ruler = phone ? 40 : 104
  const inset = phone ? 16 : 48
  const cut = phone
    ? Math.max(102, width * 0.31)
    : Math.min(620, Math.max(250, width * 0.345))
  const face = cut - ruler
  const wide = width * (phone ? 0.68 : 0.7)
  const aside = face * (phone ? 0.28 : 0.45)

  const y = (moment: number) => (now - moment) * month
  const at = (depth: number) => now - depth / month

  const shut = y(startOf('2023-03'))
  const closing = (depth: number) => smooth((depth - shut) / (month * 5))
  const cutBase = (depth: number) => cut + (wide - cut) * closing(depth)

  const gate = ruler + tall * 0.45
  const camps = [
    0,
    ...Object.values(CAMP_STARTS).map((start) => y(startOf(start))),
  ]
  const lean = (depth: number) =>
    phone
      ? Math.max(
          ...camps.map((camp) =>
            smooth((115 - Math.abs(depth - camp - 10)) / 70),
          ),
        )
      : 0

  const path = (depth: number) => {
    const span = cutBase(depth) - ruler
    const roam = closing(depth)
    const turn = depth / month / (phone ? 1.5 : 2.3)
    const back = Math.abs((turn % 2) - 1) * 2 - 1
    const sway = Math.sin((back * Math.PI) / 2)
    const bend = sway + (1 - sway) * lean(depth)
    const middle = cutBase(depth) - span * ((phone ? 0.32 : 0.25) + roam * 0.14)
    const swing = span * ((phone ? 0.13 : 0.12) + roam * 0.1)
    const x = middle + bend * swing + drift(depth / 260, 5) * face * 0.03
    if (!compact) return x
    return x + (gate - x) * smooth((depth - height + tall * 5.4) / (tall * 3.4))
  }

  const detours = DETOURS.map(([start, end]) => ({
    top: y(endOf(end)),
    bottom: y(startOf(start)),
  }))

  const detour = (depth: number) => {
    const found = detours.find(
      ({ top, bottom }) => depth >= top && depth <= bottom,
    )
    if (!found) return path(depth)
    const u = (depth - found.top) / (found.bottom - found.top)
    const out = Math.sin(Math.min(1, u / 0.2, (1 - u) / 0.2) * (Math.PI / 2))
    return path(depth) - out * aside + drift(depth / 90, 8) * out * face * 0.04
  }

  const cutAt = (depth: number) =>
    cutBase(depth) + rough(depth / 46, 21) * (phone ? 6 : 15)

  const silhouette = (depth: number) => {
    const u = depth / (month * (phone ? 5 : 11))
    const start = phone ? ruler + 6 : ruler + face * 0.3
    return (
      start - (start + 30) * u ** 0.8 + rough(depth / 40, 60) * (phone ? 3 : 10)
    )
  }

  const sample = (
    from: number,
    to: number,
    x: (depth: number) => number,
    step = 11,
  ): Point[] => {
    const count = Math.max(2, Math.ceil((to - from) / step))
    return Array.from({ length: count + 1 }, (_, i) => {
      const depth = from + ((to - from) * i) / count
      return [x(depth), depth] as const
    })
  }

  return {
    width,
    phone,
    compact,
    now,
    month,
    height,
    tall,
    ruler,
    inset,
    gate,
    cut,
    face,
    cutBase,
    y,
    at,
    path,
    detour,
    detours,
    cutAt,
    silhouette,
    sample,
  }
}

function smooth(share: number) {
  const u = Math.min(1, Math.max(0, share))
  return u * u * (3 - 2 * u)
}
