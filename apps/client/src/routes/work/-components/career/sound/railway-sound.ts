import type { WorldSound } from '../../../../-components/sound/world'

const file = (name: string) => `/work/railway/sound/${name}`
const NATURAL = [0.95, 1, 1.05]
const CLACKS = ['joint-1', 'joint-2', 'joint-3'].map(file)

export const SOUND = {
  paper: 0,
  bed: { air: 0.7 },
  places: {
    platform: {
      loops: [
        { name: file('spring'), seconds: 16, level: 0.41, rates: [1, 0.96] },
      ],
    },
    winter: {
      loops: [{ name: 'wind', seconds: 16, level: 0.57, rates: [0.92, 0.84] }],
    },
    spring: {
      loops: [
        { name: file('spring'), seconds: 16, level: 0.68, rates: [1, 0.96] },
      ],
    },
    summer: {
      loops: [{ name: 'birds', seconds: 18, level: 0.46, rates: [0.94, 0.9] }],
    },
    rain: {
      loops: [{ name: 'rain', seconds: 13, level: 0.68, rates: [0.94, 0.9] }],
    },
    autumn: {
      loops: [
        { name: 'sparrows', seconds: 18, level: 0.57, rates: [0.94, 0.9] },
      ],
    },
    valley: {
      loops: [
        { name: 'river', seconds: 13, level: 0.32, rates: [0.84, 0.8] },
        { name: 'wind', seconds: 16, level: 0.41, rates: [0.8, 0.74] },
      ],
    },
  },
  motions: {
    wheels: { file: file('wheels'), seconds: 12, level: 0.72 },
    hollow: { file: file('hollow'), seconds: 12, level: 0.72 },
    steam: { file: file('steam'), seconds: 6, level: 0.3 },
  },
  samples: {
    joint: {
      files: CLACKS,
      rates: NATURAL,
      level: 0.39,
      gap: 0.03,
      echo: 0.05,
    },
    span: {
      files: CLACKS,
      rates: [0.8, 0.84],
      level: 0.44,
      gap: 0.03,
      echo: 0.6,
    },
    points: {
      files: [file('points')],
      rates: NATURAL,
      level: 0.39,
      gap: 0.6,
      echo: 0.2,
    },
    couple: {
      files: [file('couple')],
      rates: [0.94, 1],
      level: 0.39,
      gap: 0.1,
      echo: 0.2,
    },
    whistle: {
      files: [file('whistle')],
      rates: [1],
      level: 0.26,
      gap: 6,
      echo: 0.9,
    },
    bell: { files: [file('bell')], rates: [1], level: 0.34, gap: 1, echo: 0.5 },
    punch: {
      files: [file('punch')],
      rates: NATURAL,
      level: 0.44,
      gap: 0.3,
      echo: 0.05,
    },
    pages: {
      files: ['page-2', 'page-3'],
      rates: [0.9, 1],
      level: 0.47,
      gap: 0.3,
      echo: 0.1,
    },
    door: {
      files: ['door-1', 'door-3'],
      rates: [0.9, 1],
      level: 0.39,
      gap: 0.3,
      echo: 0.15,
    },
    drawer: {
      files: [file('drawer')],
      rates: NATURAL,
      level: 0.42,
      gap: 0.3,
      echo: 0.1,
    },
    coin: {
      files: [file('coin')],
      rates: NATURAL,
      level: 0.26,
      gap: 0.3,
      echo: 0.2,
    },
    tick: {
      files: ['tick'],
      rates: [0.749, 1],
      level: 0.39,
      gap: 0.3,
      echo: 0.3,
    },
    wings: {
      files: ['wings'],
      rates: [0.95, 1.05],
      level: 0.44,
      gap: 0.6,
      echo: 0.2,
    },
    cloth: {
      files: [file('cloth')],
      rates: NATURAL,
      level: 0.44,
      gap: 0.3,
      echo: 0.1,
    },
    latch: {
      files: [file('latch')],
      rates: [0.9, 1],
      level: 0.39,
      gap: 0.3,
      echo: 0.1,
    },
    ball: {
      files: ['fault'],
      rates: [0.78, 0.84],
      level: 0.39,
      gap: 0.3,
      echo: 0.25,
    },
  },
} satisfies WorldSound
