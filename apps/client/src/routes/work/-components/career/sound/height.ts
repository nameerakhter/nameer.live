import { type FindId, findById } from '../career-data'
import { startOf } from '../time'

import { climb } from './climb'

const ZONES = [
  { at: startOf('2026-10'), zone: 'ridge' },
  { at: startOf('2025-11'), zone: 'pasture' },
  { at: startOf('2024-06'), zone: 'forest' },
  { at: startOf('2023-04'), zone: 'forest' },
  { at: startOf('2022-03'), zone: 'garden' },
  { at: startOf('2021-05'), zone: 'town' },
] as const

let moment = Infinity
let inside: FindId | undefined
let road = 1

export function approach(share: number) {
  road = share
  settle()
}

export function standAt(next: number) {
  moment = next
  settle()
}

export function enter(id: FindId | undefined) {
  inside = id
  settle()
}

function settle() {
  if (inside && findById(inside)?.post !== 'taxida')
    return climb.blend({ cave: 1 })
  if (!inside && road < 1)
    return climb.blend({ pasture: 1 - road, ridge: road })
  const near = inside ? 0.3 : 1
  const below = ZONES.findIndex(({ at }) => at <= moment)
  const b = ZONES[below < 0 ? ZONES.length - 1 : below]
  const a = ZONES[below < 1 ? ZONES.indexOf(b) : below - 1]
  if (a.zone === b.zone) return climb.blend({ [b.zone]: near })
  const share = (a.at - moment) / (a.at - b.at)
  climb.blend({ [a.zone]: (1 - share) * near, [b.zone]: share * near })
}
