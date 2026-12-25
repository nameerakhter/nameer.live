import { lookAt } from '../ride/seasons'
import { yearAndMonth } from '../timeline'

type Season = 'winter' | 'spring' | 'summer' | 'autumn'

const MIDDLES: readonly { at: number; season: Season }[] = [
  { at: 0.8, season: 'winter' },
  { at: 3, season: 'spring' },
  { at: 5.2, season: 'summer' },
  { at: 9.6, season: 'autumn' },
  { at: 11.6, season: 'winter' },
]
const HEAVIEST_RAIN = 0.8

export function seasonsAt(date: number) {
  const at = yearAndMonth(date).month + (date - Math.floor(date))
  const found = MIDDLES.findIndex((middle) => middle.at > at)
  const next = MIDDLES[Math.max(0, found)]
  const last = MIDDLES[(found < 1 ? MIDDLES.length : found) - 1]
  const length = (next.at - last.at + 12) % 12
  const share = ((at - last.at + 12) % 12) / length
  const rain = (lookAt(date).rain ?? 0) / HEAVIEST_RAIN
  const weights = { winter: 0, spring: 0, summer: 0, autumn: 0, rain }
  weights[last.season] += (1 - share) * (1 - rain)
  weights[next.season] += share * (1 - rain)
  return weights
}
