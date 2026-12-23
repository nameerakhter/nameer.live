import {
  bubble,
  classroom,
  crossing,
  laneLines,
  queue,
  retrieval,
  ring,
  sorting,
  zebra,
} from './formations'
import { spell } from './letters'
import type { Formation, Rect } from './types'
import { FAMILY } from './wardrobe'

export type Script = {
  word: string
  sorted: boolean
  question: number | null
}

type LayoutOptions = {
  height: number
  narrow: boolean
  counts: Counts
  script: () => Script
}

export type Counts = ReturnType<typeof countsFor>

export const countsFor = (narrow: boolean) =>
  narrow
    ? {
        hero: 1150,
        river: 200,
        ring: 210,
        sort: 400,
        bubble: 380,
        field: 260,
        roads: 90,
        end: 850,
        wander: 30,
        total: 2400,
      }
    : {
        hero: 1900,
        river: 620,
        ring: 420,
        sort: 1120,
        bubble: 690,
        field: 520,
        roads: 300,
        end: 1650,
        wander: 110,
        total: 4600,
      }

export type Floor = ReturnType<typeof layFloor>

export const layFloor = (
  root: HTMLElement,
  { height, narrow, counts, script }: LayoutOptions,
) => {
  const find = (selector: string) => {
    const el = root.querySelector<HTMLElement>(selector)
    if (!el) throw new Error(`Missing element: ${selector}`)
    return el
  }
  const box = (name: string) => rectOf(find(`[data-crowd="${name}"]`))
  const section = (name: string) =>
    rectOf(find(`[data-crowd="${name}"]`).closest('section') ?? root)
  const all = (selector: string) =>
    [...root.querySelectorAll(selector)].map(rectOf)

  const lanes = narrow ? 4 : 5
  const lane = box('queue')
  const door = box('door')
  find('[data-crowd="queue"] path').setAttribute('d', laneLines(lane, lanes))
  const cross = crossing(
    section('river'),
    { ...box('river'), x: 0, w: root.clientWidth },
    counts.river,
    height,
    narrow,
  )
  const groups = all('[data-crowd-group]').map((r) => ({ ...r, y: r.y + 24 }))

  const formations = {
    hero: heroWord(root, { height, narrow, counts, script }),
    queue: queue(
      section('queue'),
      lane,
      { x: door.x + door.w / 2, y: door.y + door.h - height },
      lanes,
      height,
    ),
    bubble: bubble(section('bubble'), box('bubble'), counts.bubble, height),
    search: retrieval(
      section('field'),
      box('field'),
      box('shelf'),
      counts.field,
      height,
      () => script().question,
    ),
    river: cross.formation,
    classroom: classroom(section('classroom'), box('classroom'), height),
    ring: ring(section('ring'), box('ring'), counts.ring, height),
    sort: sorting(
      section('sort'),
      box('sort'),
      groups,
      counts.sort,
      height,
      () => script().sorted,
    ),
    roads: zebra(
      section('road'),
      all('[data-crowd="road"]'),
      counts.roads,
      height,
    ),
    end: farewell(root, { height, narrow, counts, script }),
  } satisfies Record<string, Formation>

  const [x, y, w, h] = cross.river.rect
  return {
    formations,
    river: cross.river,
    yard: box('ring'),
    solids: [
      ...all('[data-solid], [data-crowd="ring"]'),
      { x, y: y + 50, w, h: h - 100 },
    ],
  }
}

export const heroWord = (
  root: HTMLElement,
  { height, narrow, counts, script }: LayoutOptions,
): Formation => {
  const el = root.querySelector('[data-crowd="hero"]') ?? root
  const word = script().word || 'NAMEER'
  const lines = narrow && word === 'NAMEER' ? ['NAM', 'EER'] : [word]
  return {
    ...spell(
      rectOf(el.closest('section') ?? el),
      rectOf(el),
      lines,
      counts.hero,
      height,
    ),
    accepts: (family) => family !== FAMILY.yellow,
  }
}

export const farewell = (
  root: HTMLElement,
  { height, narrow, counts, script }: LayoutOptions,
): Formation => {
  const el = root.querySelector('[data-crowd="end"]') ?? root
  const { word } = script()
  const plain = narrow ? ['SAY', 'HI'] : ['SAY HI']
  return {
    ...spell(
      rectOf(el.closest('section') ?? el),
      rectOf(el),
      word ? ['HI', word] : plain,
      counts.end,
      height,
    ),
    accepts: (family) => family !== FAMILY.blue,
  }
}

export const rectOf = (el: Element): Rect => {
  const r = el.getBoundingClientRect()
  return { x: r.x + scrollX, y: r.y + scrollY, w: r.width, h: r.height }
}
