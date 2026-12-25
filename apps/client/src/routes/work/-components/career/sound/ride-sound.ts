import { clamp, smooth } from '../../../../-components/story/math'
import type { Cargo } from '../career-data'
import { LEGS } from '../journey'
import { MONTH } from '../ride/line'
import { CARS, SIDINGS } from '../ride/sidings'
import { NOW, OPEN_TRACK, SECTIONS } from '../timeline'

import { railway } from './railway'
import { seasonsAt } from './seasons'

type Ride = {
  train: number
  month: number
  leg: number
  delta: number
  jump: boolean
  still: boolean
}

const RAIL = 7
const BOGIES = 2.2
const FULL_SPEED = 150
const CROWDED = 0.19
const WHISTLE = 0.5
const AGAIN = 25
const IRON_AGAIN = 1.5
const BREATH = 5.6
const REACH = 7

const STATIONS = SECTIONS.map(({ from }) => from * MONTH)
const POINTS = SIDINGS.flatMap(({ from, to, loop }) =>
  loop ? [from, to] : [from],
)
const COUPLINGS = [
  ...new Set(
    CARS.flatMap(({ siding, slot, wait }) => {
      if (!siding) return []
      return Math.round(siding.loop ? siding.to : wait + slot)
    }),
  ),
]
const LOADS: Record<Cargo, Parameters<typeof railway.cue>[0]> = {
  books: 'pages',
  safe: 'latch',
  bearing: 'ball',
  head: 'pages',
  doors: 'door',
  files: 'drawer',
  coins: 'coin',
  sundial: 'tick',
  tree: 'wings',
  tents: 'cloth',
  taxi: 'latch',
}

export class RideSound {
  private before: number | undefined
  private leg = -1
  private speed = 0
  private rest = 0
  private clock = 0
  private readonly heard = new Map<string, number>()

  tick({ train, month, leg, delta, jump, still }: Ride) {
    const before = this.before ?? train
    const moved = jump || still ? 0 : train - before
    this.before = train
    this.clock += delta
    this.card(leg)
    this.arrive(before, train, still)
    this.roll(moved, delta)
    const pace = clamp(this.speed / FULL_SPEED) ** 0.5
    const bridge = overBridge(train)
    if (moved) {
      this.joints(before, train, bridge)
      this.iron(before, train)
    }
    if (!still) this.voices(pace, bridge, delta)
    this.land(month, pace, bridge)
  }

  dispose() {
    railway.blend(undefined)
  }

  private card(index: number) {
    if (index === this.leg) return
    const first = this.leg < 0
    this.leg = index
    const { ticket, wagon } = LEGS[index]
    if (first || !ticket) return
    if (wagon) railway.cue(LOADS[wagon.cargo], { delay: 0.1, pan: -0.2 })
    else railway.cue('punch', { delay: 0.1, pan: -0.25 })
  }

  private arrive(before: number, train: number, still: boolean) {
    STATIONS.forEach((station, i) => {
      if (before < station && train >= station && this.fresh(`bell${i}`)) {
        railway.cue('bell', { pan: 0.25 })
        railway.cue('bell', { pan: 0.25, level: 0.6, delay: 1.1 })
      }
      const sign = station - WHISTLE * MONTH
      const near = before < sign && train >= sign && train < station
      if (near && !still && this.fresh(`whistle${i}`))
        railway.cue('whistle', { pan: 0.4 })
    })
  }

  private fresh(name: string, again = AGAIN) {
    const last = this.heard.get(name) ?? -Infinity
    if (this.clock - last < again) return false
    this.heard.set(name, this.clock)
    return true
  }

  private roll(moved: number, delta: number) {
    const raw = Math.abs(moved) / delta
    const ease = 1 - Math.exp(-delta / (raw > this.speed ? 0.08 : 0.16))
    this.speed += (raw - this.speed) * ease
    if (this.speed < 0.4) this.speed = 0
    this.rest = this.speed ? 0 : this.rest + delta
  }

  private joints(before: number, train: number, bridge: number) {
    const { speed } = this
    const every =
      RAIL * 2 ** Math.max(0, Math.ceil(Math.log2((speed * CROWDED) / RAIL)))
    if (Math.floor(before / every) === Math.floor(train / every)) return
    const name = bridge > 0.5 ? 'span' : 'joint'
    const level = 1 - 0.45 * clamp(speed / FULL_SPEED)
    const pan = Math.random() * 0.2 - 0.1
    const delay = clamp(BOGIES / speed, 0.07, 0.17)
    railway.cue(name, { level, pan })
    railway.cue(name, { level: level * 0.7, pan, delay })
  }

  private iron(before: number, train: number) {
    if (crosses(POINTS, before, train) && this.fresh('points', IRON_AGAIN))
      railway.cue('points', { pan: 0.2 })
    if (!crosses(COUPLINGS, before, train)) return
    if (!this.fresh('couple', IRON_AGAIN)) return
    const level = train > before ? 1 : 0.6
    railway.cue('couple', { level, pan: -0.3 })
    railway.cue('couple', { level: level * 0.45, pan: -0.45, delay: 0.24 })
  }

  private voices(pace: number, bridge: number, delta: number) {
    if (this.speed) {
      const rate = 0.86 + 0.26 * pace
      railway.run('wheels', pace * (1 - 0.35 * bridge), rate)
      railway.run('hollow', pace * bridge, rate)
      return
    }
    const wake = clamp((this.rest - 0.8) / 2)
    const settle = 1 - 0.45 * clamp((this.rest - 20) / 30)
    const breath = Math.sin((this.rest / BREATH) * Math.PI) ** 2
    if (delta && wake)
      railway.run('steam', wake * settle * (0.12 + 0.88 * breath))
  }

  private land(month: number, pace: number, bridge: number) {
    const painted = 1 - 0.65 * smooth(NOW - 0.12, NOW, month)
    const open = painted * (1 - bridge) * (1 - 0.4 * pace)
    const seasons = seasonsAt(month)
    railway.blend({
      winter: seasons.winter * open,
      spring: seasons.spring * open,
      summer: seasons.summer * open,
      autumn: seasons.autumn * open,
      rain: seasons.rain * open,
      valley: bridge * (1 - 0.3 * pace),
    })
  }
}

function crosses(marks: readonly number[], before: number, train: number) {
  return marks.some((mark) => before < mark !== train < mark)
}

function overBridge(train: number) {
  return OPEN_TRACK.reduce((most, { from, to }) => {
    const start = from * MONTH
    const end = to * MONTH
    const inside =
      smooth(start - REACH, start + REACH, train) *
      (1 - smooth(end - REACH, end + REACH, train))
    return Math.max(most, inside)
  }, 0)
}
