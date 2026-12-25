import type { FindId } from '../career-data'

import type { climb } from './climb'

export type Beat = {
  part: string
  at: readonly number[]
  cue: Parameters<typeof climb.cue>[0]
  level?: number
  rate?: number
}

type Hum = {
  name: Parameters<typeof climb.run>[0]
  amount: number
  rate?: number
  part?: string
  moves?: readonly (readonly [number, number])[]
}

export type Work = { beats?: readonly Beat[]; hum?: Hum }

export const WORKS: Record<FindId, Work> = {
  alerts: { beats: [{ part: '.m-light', at: [0.08], cue: 'bell' }] },
  fares: {
    beats: [
      { part: '.m-drop', at: [0.6], cue: 'slip', level: 0.7 },
      { part: '.m-print', at: [0.55], cue: 'latch', level: 0.6 },
    ],
    hum: { name: 'gears', amount: 0.6 },
  },
  'operator-app': {
    beats: [
      {
        part: '.m-carry',
        at: [0.35, 0.9, 1.1, 1.65],
        cue: 'latch',
        level: 0.5,
      },
    ],
    hum: {
      name: 'rope',
      amount: 1,
      part: '.m-carry',
      moves: [
        [0.1, 0.35],
        [0.6, 0.9],
        [1.1, 1.4],
        [1.65, 1.9],
      ],
    },
  },
  'apuni-sarkar': {
    beats: [
      { part: '.m-door', at: [0.3], cue: 'door' },
      { part: '.m-door', at: [0.88], cue: 'door', rate: 0.82, level: 0.7 },
    ],
  },
  'ask-monal': { beats: [{ part: '.m-leaf', at: [0.5], cue: 'leaf' }] },
  'mission-kiwi': {
    beats: [
      { part: '.m-stamp', at: [0.2], cue: 'press' },
      { part: '.m-belt', at: [0.94], cue: 'coin' },
    ],
  },
  nhm: {
    beats: [
      {
        part: '.m-hour + .m-spin',
        at: Array.from({ length: 9 }, (_, i) => (i + 0.5) / 9),
        cue: 'tick',
      },
    ],
    hum: { name: 'gears', amount: 0.35, rate: 0.9 },
  },
  'e-office': {
    beats: [
      { part: '.m-drawer', at: [0.08], cue: 'drawer' },
      { part: '.m-drawer', at: [0.38], cue: 'drawer', rate: 0.8, level: 0.7 },
    ],
  },
  'chat-forge': {
    beats: [{ part: '.m-hammer', at: [0.21], cue: 'hammer' }],
    hum: { name: 'fire', amount: 1 },
  },
  kumbh: { hum: { name: 'river', amount: 1 } },
  bearings: {
    beats: [{ part: '.m-wave', at: [0.25, 0.75], cue: 'ball' }],
    hum: { name: 'gears', amount: 0.8, rate: 1.15 },
  },
  'virtual-lab': { hum: { name: 'bubbles', amount: 1 } },
  'payment-forms': {
    beats: [
      { part: '.m-stretch', at: [0.25, 0.8], cue: 'slip' },
      { part: '.m-stretch', at: [0.45], cue: 'latch', level: 0.7 },
    ],
  },
  'ml-explainer': {
    beats: [{ part: '.m-turn', at: [0.62], cue: 'latch', level: 0.6 }],
    hum: {
      name: 'gears',
      amount: 1,
      rate: 1.1,
      part: '.m-turn',
      moves: [
        [0, 0.6],
        [0.9, 1],
      ],
    },
  },
  'stray-reporter': { hum: { name: 'rain', amount: 1 } },
}
