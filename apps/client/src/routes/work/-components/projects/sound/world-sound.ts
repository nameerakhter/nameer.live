import type { WorldSound } from '../../../../-components/sound/world'

const file = (name: string) => `/work/sound/post/${name}`
const hill = { name: file('hill'), seconds: 17, rates: [1, 0.96] } as const

export const SOUND = {
  bed: { voices: [0.9, 1, 1, 1.1, 1.1, 1, 1], air: 0.6 },
  paper: 0.6,
  places: {
    office: {
      loops: [{ ...hill, level: 0.6 }],
      scatter: { cues: ['clock'], every: [1, 1] },
      rare: { cues: ['pen'], every: [11, 21] },
    },
    letter: { loops: [{ ...hill, level: 0.3 }] },
  },
  samples: {
    clock: {
      files: ['tick-1', 'tock-1', 'tick-2', 'tock-2'].map(file),
      rates: [1],
      level: 0.11,
      gap: 0.5,
      echo: 0.3,
    },
    pen: {
      files: ['pen-1', 'pen-2', 'pen-3'].map(file),
      rates: [0.92, 1, 1.06],
      level: 0.2,
      gap: 0.2,
      echo: 0.15,
    },
    crisp: fold('crisp', 0.42),
    thin: fold('thin', 0.5),
    kraft: fold('kraft', 0.42),
    map: fold('map', 0.5),
    string: {
      files: [file('string')],
      rates: [0.96, 1.03],
      level: 0.4,
      gap: 0.6,
      echo: 0.12,
    },
    lift: {
      files: ['letter'],
      rates: [0.95, 1, 1.05],
      level: 0.34,
      gap: 0.4,
      echo: 0.12,
    },
    photo: {
      files: ['photo-1', 'photo-2'].map(file),
      rates: [0.94, 1, 1.06],
      level: 0.36,
      gap: 0.15,
      echo: 0.1,
    },
    stamp: {
      files: [file('stamp')],
      rates: [0.95, 1, 1.05],
      level: 0.42,
      gap: 0.3,
      echo: 0.2,
    },
    step: {
      files: ['step-1', 'step-2', 'step-3', 'step-4', 'step-5'],
      rates: [0.94, 1, 1.07],
      level: 0.16,
      gap: 0.17,
      echo: 0.15,
    },
  },
} satisfies WorldSound

function fold(paper: string, level: number) {
  return {
    files: [1, 2, 3].map((take) => file(`${paper}-${take}`)),
    rates: [0.96, 1, 1.04],
    level,
    gap: 0.06,
    echo: 0.12,
  }
}
