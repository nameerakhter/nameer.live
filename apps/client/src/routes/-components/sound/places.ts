import type { ShotName } from '../story/player'

import type { Cue } from './cues'

type Loop = {
  name: string
  seconds: number
  level: number
  rates: readonly [number, number]
}

export type Scatter<Name extends string = Cue> = {
  cues: readonly Name[]
  every: readonly [number, number]
}

export type Place<Name extends string = Cue> = {
  loops: readonly Loop[]
  scatter?: Scatter<Name>
  still?: Scatter<Name>
}

const EVEN = [1, 0.96] as const

const river: Loop = { name: 'river', seconds: 13, level: 0.6, rates: EVEN }
const crowd: Loop = { name: 'crowd', seconds: 13, level: 0.5, rates: [1, 0.93] }

export const PLACES: Record<ShotName, Place> = {
  cover: {
    loops: [{ name: 'wind', seconds: 16, level: 0.62, rates: [1, 0.9] }],
  },
  taxi: {
    loops: [{ name: 'engine', seconds: 7, level: 0.5, rates: [1, 0.88] }],
    scatter: { cues: ['horn'], every: [9, 17] },
    still: { cues: ['bell'], every: [14, 22] },
  },
  doors: {
    loops: [],
    scatter: { cues: ['knock', 'creak', 'door'], every: [1.8, 4.5] },
  },
  tree: {
    loops: [{ name: 'birds', seconds: 18, level: 0.55, rates: EVEN }],
    scatter: { cues: ['wings'], every: [9, 18] },
  },
  giant: {
    loops: [],
    scatter: { cues: ['heavy'], every: [8, 14] },
    still: { cues: ['breath'], every: [5.7, 5.7] },
  },
  river: {
    loops: [river, crowd],
    scatter: { cues: ['temple'], every: [6, 12] },
  },
  sundial: {
    loops: [],
    scatter: { cues: ['tick'], every: [1, 1] },
  },
  rain: {
    loops: [{ name: 'rain', seconds: 13, level: 0.62, rates: EVEN }],
    scatter: { cues: ['whine'], every: [15, 28] },
  },
  mill: {
    loops: [{ name: 'mill', seconds: 18, level: 0.6, rates: [1, 0.94] }],
    still: { cues: ['fault'], every: [0.75, 0.75] },
  },
  road: {
    loops: [{ name: 'sparrows', seconds: 18, level: 0.64, rates: EVEN }],
    scatter: { cues: ['stone'], every: [11, 19] },
  },
  home: {
    loops: [{ name: 'crickets', seconds: 12, level: 0.64, rates: [1, 0.98] }],
    scatter: { cues: ['arrive'], every: [16, 26] },
  },
}
