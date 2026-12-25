import { START } from './career-data'
import { type Point, drift, rough } from './ink'
import { type Month, endOf, startOf } from './time'

export type Mountain = ReturnType<typeof createMountain>

const DETOURS: readonly (readonly [Month, Month])[] = [
  ['2023-06', '2023-08'],
  ['2024-01', '2024-08'],
]

export function createMountain(width: number, rem: number, now: number) {
  const phone = width < 768
  const month = Math.round(rem * (width < 360 ? 7 : phone ? 6 : 5.25))
  const compact = width < 1024
  const height = (now - START) * month
  const ruler = phone ? Math.min(52, Math.max(46, width * 0.14)) : 104
  const cut = phone ? width * 0.31 : Math.min(620, Math.max(250, width * 0.345))
  const face = cut - ruler
  const wide = width * (phone ? 0.68 : 0.7)
  const aside = face * (phone ? 0.36 : 0.45)

  const y = (moment: number) => (now - moment) * month
  const at = (depth: number) => now - depth / month

  const shut = y(startOf('2023-03'))
  const closing = (depth: number) => {
    const u = Math.min(1, Math.max(0, (depth - shut) / (month * 5)))
    return u * u * (3 - 2 * u)
  }
  const cutBase = (depth: number) => cut + (wide - cut) * closing(depth)

  const path = (depth: number) => {
    const span = cutBase(depth) - ruler
    const roam = closing(depth)
    const turn = depth / month / (phone ? 1.5 : 2.3)
    const back = Math.abs((turn % 2) - 1) * 2 - 1
    const bend = Math.sin((back * Math.PI) / 2)
    const middle = cutBase(depth) - span * ((phone ? 0.3 : 0.25) + roam * 0.14)
    const swing = span * ((phone ? 0.13 : 0.12) + roam * 0.1)
    return middle + bend * swing + drift(depth / 260, 5) * face * 0.03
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
    ruler,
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
