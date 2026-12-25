import type { WorldSound } from '../../../../-components/sound/world'

const file = (name: string) => `/work/sound/bioscope/${name}`

export const SOUND = {
  bed: { voices: [1.25, 1.1, 1, 0.9, 0.75, 0.6, 0.6], air: 0.7 },
  paper: 0.4,
  places: {
    fair: {
      loops: [
        { name: file('mela'), seconds: 17, level: 0.5, rates: [1, 0.93] },
        { name: 'crickets', seconds: 12, level: 0.3, rates: [0.94, 0.9] },
      ],
    },
    box: {
      loops: [
        { name: file('hush'), seconds: 9, level: 0.78, rates: [1, 0.91] },
      ],
    },
  },
  motions: {
    crank: { file: file('crank'), seconds: 4.6, level: 0.5 },
    reel: { file: file('reel'), seconds: 4.8, level: 0.55 },
  },
  samples: {
    tooth: {
      files: ['tooth-1', 'tooth-2', 'tooth-3', 'tooth-4'].map(file),
      rates: [0.94, 0.98, 1, 1.04],
      level: 0.3,
      gap: 0.045,
      echo: 0.1,
    },
    shut: {
      files: ['shut-1', 'shut-2'].map(file),
      rates: [0.92, 1],
      level: 0.38,
      gap: 0.15,
      echo: 0.25,
    },
    open: {
      files: ['open-1', 'open-2'].map(file),
      rates: [0.96, 1.04],
      level: 0.4,
      gap: 0.2,
      echo: 0.25,
    },
    lens: {
      files: ['lens-1', 'lens-2'].map(file),
      rates: [0.96, 1],
      level: 0.5,
      gap: 0.4,
      echo: 0.2,
    },
    pull: {
      files: ['pull-1', 'pull-2'].map(file),
      rates: [0.94, 1, 1.05],
      level: 0.36,
      gap: 0.18,
      echo: 0.12,
    },
  },
} satisfies WorldSound
