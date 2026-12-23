import { CASE_STUDIES, type CaseStudy } from './portfolio-data'

const PLACES = ['experience', 'contact', 'crore']
const PRINTS_PER_SHEET: Record<string, number> = { 'stray-reporter': 4 }

export type Spot = {
  open?: string
  sheet?: number
}

export function parseSpot(search: Record<string, unknown>): Spot {
  const { open } = search
  if (typeof open !== 'string') return {}
  if (PLACES.includes(open)) return { open }
  const study = findStudy(open)
  if (!study) return {}
  const sheet = Math.trunc(Number(search.sheet))
  return sheet > 1 && sheet <= sheetsOf(study).length ? { open, sheet } : { open }
}

export function findStudy(id: string | undefined) {
  return CASE_STUDIES.find((study) => study.id === id)
}

export function sheetsOf({ id, images }: CaseStudy) {
  const size = PRINTS_PER_SHEET[id] ?? 2
  const sheets = [images.slice(0, 2)]
  for (let i = 2; i < images.length; i += size) sheets.push(images.slice(i, i + size))
  return sheets
}

export function spotAfter({ open, sheet = 1 }: Spot): Spot {
  const study = findStudy(open)
  if (!study) return {}
  if (sheet < sheetsOf(study).length) return { open, sheet: sheet + 1 }
  const next = CASE_STUDIES[CASE_STUDIES.indexOf(study) + 1]
  return { open: next ? next.id : 'experience' }
}

export function spotBefore({ open, sheet = 1 }: Spot): Spot {
  return sheet > 2 ? { open, sheet: sheet - 1 } : { open }
}
