import type { WorldSound } from '../../../../-components/sound/world'

const file = (name: string) => `/work/climb/sound/${name}`
const NATURAL = [0.95, 1, 1.05]
const STEPS = ['step-1', 'step-2', 'step-3', 'step-4', 'step-5']

export const SOUND = {
  paper: 0,
  bed: { air: 0.7 },
  places: {
    ridge: {
      loops: [
        { name: 'wind', seconds: 16, level: 0.54, rates: [1.06, 0.98] },
        { name: file('flags'), seconds: 14, level: 0.41, rates: [1, 0.92] },
      ],
    },
    pasture: {
      loops: [{ name: 'wind', seconds: 16, level: 0.41, rates: [0.9, 0.84] }],
      scatter: { cues: ['herd'], every: [7, 15] },
    },
    forest: {
      loops: [
        { name: file('stream'), seconds: 14, level: 0.49, rates: [1, 0.94] },
        { name: 'birds', seconds: 18, level: 0.41, rates: [0.96, 0.92] },
      ],
    },
    garden: {
      loops: [
        { name: file('garden'), seconds: 16, level: 0.68, rates: [1, 0.96] },
      ],
    },
    town: {
      loops: [
        { name: 'sparrows', seconds: 18, level: 0.54, rates: [0.94, 0.9] },
        { name: 'crowd', seconds: 13, level: 0.16, rates: [0.9, 0.84] },
      ],
    },
    cave: {
      loops: [
        { name: file('cave'), seconds: 14, level: 0.41, rates: [1, 0.93] },
      ],
    },
  },
  motions: {
    gears: { file: 'mill', seconds: 18, level: 0.41 },
    rope: { file: file('rope'), seconds: 6, level: 0.41 },
    fire: { file: file('fire'), seconds: 9, level: 0.41 },
    river: { file: 'river', seconds: 13, level: 0.54 },
    bubbles: { file: file('bubbles'), seconds: 6, level: 0.41 },
    rain: { file: 'rain', seconds: 13, level: 0.47 },
  },
  samples: {
    step: { files: STEPS, rates: NATURAL, level: 0.32, gap: 0.17, echo: 0.05 },
    herd: {
      files: [file('herd')],
      rates: [0.9, 1, 1.1],
      level: 0.27,
      gap: 3,
      echo: 0.8,
    },
    stone: {
      files: [file('stone')],
      rates: [0.96, 1.02],
      level: 0.54,
      gap: 0.3,
      echo: 0.2,
    },
    shut: {
      files: [file('shut')],
      rates: [0.96, 1.02],
      level: 0.49,
      gap: 0.3,
      echo: 0.2,
    },
    cloth: {
      files: [file('cloth')],
      rates: NATURAL,
      level: 0.46,
      gap: 0.25,
      echo: 0.05,
    },
    page: {
      files: ['page-1', 'page-2', 'page-3'],
      rates: NATURAL,
      level: 0.54,
      gap: 0.2,
      echo: 0.08,
    },
    leaf: {
      files: ['page-2', 'page-3'],
      rates: [0.86, 0.92],
      level: 0.32,
      gap: 1,
      echo: 0.08,
    },
    slip: {
      files: ['letter'],
      rates: [1, 1.1],
      level: 0.27,
      gap: 1.4,
      echo: 0.05,
    },
    bell: {
      files: [file('bell')],
      rates: [1],
      level: 0.27,
      gap: 2.5,
      echo: 0.4,
    },
    latch: {
      files: [file('latch')],
      rates: NATURAL,
      level: 0.27,
      gap: 0.3,
      echo: 0.08,
    },
    door: {
      files: ['door-1', 'door-2', 'door-3'],
      rates: NATURAL,
      level: 0.22,
      gap: 0.8,
      echo: 0.1,
    },
    press: {
      files: [file('press')],
      rates: [0.96, 1],
      level: 0.32,
      gap: 0.8,
      echo: 0.1,
    },
    coin: {
      files: [file('coin')],
      rates: NATURAL,
      level: 0.14,
      gap: 1,
      echo: 0.1,
    },
    tick: {
      files: ['tick'],
      rates: [0.749, 0.79],
      level: 0.27,
      gap: 0.5,
      echo: 0.2,
    },
    drawer: {
      files: [file('drawer')],
      rates: NATURAL,
      level: 0.27,
      gap: 0.4,
      echo: 0.08,
    },
    hammer: {
      files: [file('hammer')],
      rates: [0.96, 1, 1.02],
      level: 0.19,
      gap: 1,
      echo: 0.2,
    },
    ball: {
      files: ['fault'],
      rates: [0.78, 0.8],
      level: 0.27,
      gap: 0.5,
      echo: 0.1,
    },
  },
} satisfies WorldSound
