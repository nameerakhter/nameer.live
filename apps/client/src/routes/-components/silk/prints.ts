import {
  CASE_STUDIES,
  EXPERIENCE,
  type CaseImage,
  type Spreads,
} from '../portfolio-data'

export type Print = {
  id: string
  lines: readonly string[]
  tallLines?: readonly string[]
  isPoster: boolean
  images: readonly CaseImage[]
  spreads: Spreads
}

const NO_SPREADS: Spreads = { wide: [], tall: [] }

export const PRINTS: readonly Print[] = [
  {
    id: 'hero',
    lines: ['NAMEER'],
    tallLines: ['NA', 'ME', 'ER'],
    isPoster: true,
    images: [],
    spreads: NO_SPREADS,
  },
  ...CASE_STUDIES.map((study) => ({
    id: study.id,
    lines: study.poster,
    isPoster: false,
    images: study.images,
    spreads: study.spreads,
  })),
  {
    id: 'experience',
    lines: EXPERIENCE.map((item) => item.place.toUpperCase()),
    isPoster: false,
    images: [],
    spreads: { wide: [0], tall: [0] },
  },
  {
    id: 'contact',
    lines: ['HELLO'],
    tallLines: ['HEL', 'LO'],
    isPoster: true,
    images: [],
    spreads: NO_SPREADS,
  },
]
