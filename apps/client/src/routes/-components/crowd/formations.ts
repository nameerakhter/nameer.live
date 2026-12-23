import type { River } from './renderer'
import {
  center,
  random,
  type Formation,
  type Goal,
  type Place,
  type Rect,
} from './types'
import { FAMILY } from './wardrobe'

const TURN = 2.399963

export const queue = (
  section: Rect,
  box: Rect,
  door: Place,
  lanes: number,
  height: number,
) => {
  const gap = box.h / lanes
  const points: Place[] = []
  for (let k = 0; k < lanes; k++) {
    const y = box.y + box.h - gap * (k + 0.5)
    const ends = [box.x, box.x + box.w]
    if (k % 2) ends.reverse()
    points.push({ x: ends[0], y }, { x: ends[1], y })
  }
  points[0].x = section.x - 80
  points[points.length - 1].x = door.x
  points.push(door)
  const path = measure(points)
  const spacing = height * 0.44
  const files = 2

  const move = (slot: number, time: number, goal: Goal) => {
    const file = slot % files
    const start = (Math.floor(slot / files) + file * 0.5) * spacing
    const d = (start + time * height * 1.25) % path.length
    const p = path.at(d)
    const side =
      (file - 0.5) * height * 0.52 + (random(slot) - 0.5) * height * 0.16
    goal.x = p.x - p.dy * side
    goal.y = p.y + p.dx * side
    goal.scale = d > path.length - height * 2 ? 0 : 1
  }
  const count = Math.floor(path.length / spacing) * files
  return { rect: section, count, move } satisfies Formation
}

export const laneLines = (box: Rect, lanes: number) => {
  const gap = box.h / lanes
  return Array.from({ length: lanes + 1 }, (_, k) => {
    const y = box.h - gap * k
    const outer = k === 0 || k === lanes
    const openRight = k % 2 === 1
    const start = outer || openRight ? -gap * 0.5 : gap * 0.5
    const end = outer || !openRight ? box.w + gap * 0.5 : box.w - gap * 0.5
    return `M${start} ${y}H${end}`
  }).join('')
}

export const crossing = (
  section: Rect,
  water: Rect,
  count: number,
  height: number,
  narrow: boolean,
) => {
  const half = water.h / 2
  const middle = water.y + half
  const width = height * 0.95
  const length = section.h + 240
  const bridges = (narrow ? [0.24, 0.72] : [0.19, 0.52, 0.83]).map(
    (f) => section.x + section.w * f,
  )
  const river: River = {
    rect: [section.x, water.y - 140, section.w, water.h + 280],
    shape: [middle, half, narrow ? 14 : 34, narrow ? 0.62 : 1],
    bridges: [bridges[0], bridges[1], bridges[2] ?? -9999, width],
  }

  const move = (slot: number, time: number, goal: Goal) => {
    const spread = random(slot + 0.5)
    const down = slot % 2 === 0
    const walk =
      (random(slot) * length + time * height * (1.5 + spread * 0.7)) % length
    const y = section.y - 120 + (down ? walk : length - walk)
    const lane = (down ? -1 : 1) * (0.12 + spread * 0.68)
    const away = Math.abs(y - middle) - half - height * 2.6
    const join = smooth(away / (height * (narrow ? 2 : 4.5)))
    const above = y < middle
    const stream = narrow ? 0.94 : above ? 0.505 : 0.82
    const near = bridges[slot % bridges.length] + lane * width
    const far = section.x + section.w * (stream + lane * (narrow ? 0.05 : 0.1))
    goal.x = near + (far - near) * join
    goal.y = y
  }
  return {
    formation: { rect: section, count, move } satisfies Formation,
    river,
  }
}

export const zebra = (
  section: Rect,
  strips: Rect[],
  count: number,
  height: number,
): Formation => {
  const move = (slot: number, time: number, goal: Goal) => {
    const strip = strips[slot % strips.length]
    const pace = random(slot + 0.5)
    const right = random(slot + 0.25) > 0.5
    const length = strip.w + height * 8
    const walk =
      (random(slot) * length + time * height * (1.3 + pace * 0.9)) % length
    goal.x = strip.x - height * 4 + (right ? walk : length - walk)
    goal.y = strip.y + strip.h * (0.14 + random(slot + 0.75) * 0.76)
  }
  return { rect: section, count, move }
}

export const ring = (
  section: Rect,
  box: Rect,
  count: number,
  height: number,
): Formation => {
  const inner = Math.min(box.w, box.h) * 0.3
  const middle = center(box)
  const places = Array.from({ length: count }, (_, n): Place => {
    const area = (n * height * height * 0.17) / Math.PI
    const r = Math.sqrt(inner ** 2 + area) + random(n) * height * 0.2
    const a = n * TURN
    const x = middle.x + Math.cos(a) * r
    const y = middle.y + Math.sin(a) * r
    return { x, y, face: Math.atan2(x - middle.x, middle.y - y) }
  })
  return {
    rect: section,
    count,
    arrange: ({ owners, match }) => match(owners, places),
  }
}

export const sorting = (
  section: Rect,
  box: Rect,
  groups: Rect[],
  count: number,
  height: number,
  isSorted: () => boolean,
): Formation => ({
  rect: section,
  count,
  accepts: (family, slot) => family === Math.floor((slot / count) * 4),
  arrange: ({ owners, family }) => {
    const spiral = (n: number, c: Place): Place => {
      const r = height * 0.235 * Math.sqrt(n + 0.5)
      return {
        x: c.x + Math.cos(n * TURN) * r,
        y: c.y + Math.sin(n * TURN) * r,
      }
    }
    if (!isSorted()) {
      return owners.map((_, n) =>
        spiral(((n * 389) % owners.length) * 1.25, center(box)),
      )
    }
    const seen = [0, 0, 0, 0]
    return owners.map((i) =>
      spiral(seen[family[i]]++, center(groups[family[i]])),
    )
  },
})

export const bubble = (
  section: Rect,
  box: Rect,
  count: number,
  height: number,
): Formation => {
  const { x, y, w, h } = box
  const r = Math.min(w, h) * 0.2
  const corner = (cx: number, cy: number, from: number) =>
    Array.from({ length: 9 }, (_, k): Place => {
      const a = from + (k / 8) * (Math.PI / 2)
      return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r }
    })
  const tail = Math.min(w * 0.12, 90)
  const outline = [
    ...corner(x + w - r, y + r, -Math.PI / 2),
    ...corner(x + w - r, y + h - r, 0),
    { x: x + w * 0.3 + tail, y: y + h },
    { x: x + w * 0.3 - tail * 0.5, y: y + h + tail * 1.15 },
    { x: x + w * 0.3, y: y + h },
    ...corner(x + r, y + h - r, Math.PI / 2),
    ...corner(x + r, y + r, Math.PI),
  ]
  const path = measure([...outline, outline[0]])
  const rows = 3
  const places = Array.from({ length: count }, (_, n): Place => {
    const along = Math.floor(n / rows) / Math.ceil(count / rows)
    const p = path.at(along * path.length)
    const out =
      ((n % rows) - 1) * height * 0.36 + (random(n) - 0.5) * height * 0.1
    return { x: p.x + p.dy * out, y: p.y - p.dx * out }
  })
  return {
    rect: section,
    count,
    arrange: ({ owners, match }) => match(owners, places),
  }
}

export const classroom = (
  section: Rect,
  box: Rect,
  height: number,
): Formation => {
  const gapX = height * 1.05
  const gapY = height * 1.4
  const front = height * 3
  const cols = Math.floor(box.w / gapX)
  const rows = Math.floor((box.h - front) / gapY) + 1
  const aisle = Math.floor(cols / 2)
  const places: Place[] = [{ x: box.x + box.w / 2, y: box.y, face: 0 }]
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      if (col === aisle) continue
      places.push({
        x: box.x + (col + 0.5) * (box.w / cols),
        y: box.y + front + row * gapY,
        face: Math.PI,
      })
    }
  }
  return {
    rect: section,
    count: places.length,
    accepts: (family) => family !== FAMILY.blue,
    arrange: ({ owners, match }) => match(owners, places),
    raise: (x, y, time) => {
      if (y < box.y + front * 0.5) return 0
      const wave = (time * 0.17) % 1.6
      const at = (x - box.x) / box.w + ((y - box.y) / box.h) * 0.25
      return Math.abs(at - wave) < 0.11 ? 1 : 0
    },
  }
}

export const retrieval = (
  section: Rect,
  box: Rect,
  shelf: Rect,
  count: number,
  height: number,
  question: () => number | null,
): Formation => {
  const picked = 16
  const cols = Math.ceil(Math.sqrt((count * box.w) / box.h))
  const rows = Math.ceil(count / cols)
  const field = Array.from(
    { length: count },
    (_, n): Place => ({
      x: box.x + ((n % cols) + 0.5 + (random(n) - 0.5) * 0.6) * (box.w / cols),
      y:
        box.y +
        (Math.floor(n / cols) + 0.5 + (random(n + 0.5) - 0.5) * 0.6) *
          (box.h / rows),
    }),
  )
  let seats: Map<number, Place> | null = null
  return {
    rect: section,
    count,
    arrange: ({ owners, match }) => {
      if (!seats || owners.some((i) => !seats?.has(i))) {
        const places = match(owners, field)
        seats = new Map(owners.map((i, n) => [i, places[n]]))
      }
      const base = seats
      const asked = question()
      if (asked === null) return owners.map((i) => base.get(i) ?? center(box))
      const spot = {
        x: box.x + box.w * (asked % 2 ? 0.72 : 0.3),
        y: box.y + box.h * (asked % 2 ? 0.62 : 0.4),
      }
      const far = (i: number) => {
        const p = base.get(i) ?? spot
        return Math.hypot(p.x - spot.x, p.y - spot.y)
      }
      const near = [...owners].sort((a, b) => far(a) - far(b)).slice(0, picked)
      near.sort((a, b) => (base.get(a)?.x ?? 0) - (base.get(b)?.x ?? 0))
      const chosen = new Map(near.map((i, n) => [i, n]))
      return owners.map((i) => {
        const n = chosen.get(i)
        if (n === undefined) return base.get(i) ?? center(box)
        return {
          x: shelf.x + ((n + 0.5) / picked) * shelf.w,
          y: shelf.y + shelf.h / 2,
          face: 0,
        }
      })
    },
    raise: (_, y) => (y < box.y - height ? 1 : 0),
  }
}

const measure = (points: Place[]) => {
  const ends = [0]
  for (let k = 1; k < points.length; k++) {
    const dx = points[k].x - points[k - 1].x
    const dy = points[k].y - points[k - 1].y
    ends.push(ends[k - 1] + Math.hypot(dx, dy))
  }
  const length = ends[ends.length - 1]
  const at = (d: number) => {
    let k = 1
    while (k < ends.length - 1 && ends[k] < d) k++
    const a = points[k - 1]
    const b = points[k]
    const span = ends[k] - ends[k - 1] || 1
    const f = (d - ends[k - 1]) / span
    const dx = (b.x - a.x) / span
    const dy = (b.y - a.y) / span
    return { x: a.x + dx * span * f, y: a.y + dy * span * f, dx, dy }
  }
  return { length, at }
}

const smooth = (t: number) => {
  const k = Math.min(1, Math.max(0, t))
  return k * k * (3 - 2 * k)
}
