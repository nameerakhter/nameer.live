import { SAMPLES } from '../../../../-components/sound/samples'
import type { WorldSound } from '../../../../-components/sound/world'

const file = (name: string) => `/work/sound/bench/${name}`

export const SOUND = {
  bed: { voices: [1.1, 1.05, 1, 0.9, 0.8, 0.7, 0.6], strings: 0.7, air: 0.6 },
  paper: 0.35,
  places: {
    room: {
      loops: [
        { name: file('night'), seconds: 14, level: 0.62, rates: [1, 0.94] },
      ],
      rare: { cues: ['settle'], every: [16, 32] },
    },
  },
  samples: {
    latch: {
      files: ['latch-1', 'latch-2'].map(file),
      rates: [0.94, 1, 1.05],
      level: 0.3,
      gap: 1.2,
      echo: 0.2,
    },
    lift: {
      files: ['lift-1', 'lift-2'].map(file),
      rates: [0.95, 1, 1.05],
      level: 0.42,
      gap: 1.2,
      echo: 0.2,
    },
    land: {
      files: ['land-1', 'land-2', 'land-3'].map(file),
      rates: [0.94, 1, 1.06],
      level: 0.26,
      gap: 0.3,
      echo: 0.2,
    },
    close: {
      files: ['close-1', 'close-2'].map(file),
      rates: [0.92, 0.97],
      level: 0.4,
      gap: 1.2,
      echo: 0.25,
    },
    settle: {
      files: ['settle-1', 'settle-2'].map(file),
      rates: [0.8, 0.88, 0.95],
      level: 0.09,
      gap: 4,
      echo: 0.5,
    },
    bell: { ...SAMPLES.bell, level: 0.14 },
    creak: { ...SAMPLES.creak, level: 0.13 },
    door: { ...SAMPLES.door, level: 0.2 },
    fault: { ...SAMPLES.fault, level: 0.15, gap: 0.4 },
    horn: { ...SAMPLES.horn, level: 0.1 },
    knock: { ...SAMPLES.knock, level: 0.2 },
    letter: { ...SAMPLES.letter, level: 0.3 },
    page: { ...SAMPLES.page, level: 0.36 },
    step: { ...SAMPLES.step, level: 0.12, gap: 0.2 },
    temple: { ...SAMPLES.temple, level: 0.16 },
    tick: { ...SAMPLES.tick, level: 0.14, gap: 0.5 },
    whine: { ...SAMPLES.whine, level: 0.13 },
    wings: { ...SAMPLES.wings, level: 0.22 },
  },
} satisfies WorldSound
