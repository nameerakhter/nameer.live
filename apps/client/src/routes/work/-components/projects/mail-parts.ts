import type { CaseStudy } from '../../../-components/portfolio-data'
import { CASE_STUDIES } from '../../../-components/portfolio-data'

import type { FoldPlan } from './paper/sheet'

export type Frame = {
  label: string
  images: readonly string[]
  tall?: readonly string[]
  focus?: string
  ring?: readonly [number, number, number, number]
  note: string
}

export type Mail = {
  id: string
  title: string
  form: string
  from: string
  result: string
  inside: 'live' | 'replay' | 'pictures'
  site?: string
  savesFiles?: boolean
  links: CaseStudy['links']
  what: string
  did: string
  figure?: string
  changed?: string
  liveNote?: string
  tools: string
  paper: string
  wide: FoldPlan
  tall: FoldPlan
  frames: readonly Frame[]
}

export const work = (path: string) => `/work/${path}.webp`
export const post = (name: string) => `/work/post/${name}.webp`

export function study(id: string) {
  const found = CASE_STUDIES.find((item) => item.id === id)
  if (!found) throw new Error(`No project called ${id}`)
  return {
    id,
    title: found.title,
    links: found.links,
    tools: found.tags.join(', '),
  }
}

export const fold = (
  first: FoldPlan['first'],
  x: FoldPlan['x']['fold'],
  across: number,
  y: FoldPlan['y']['fold'],
  down: number,
): FoldPlan => ({
  first,
  x: { fold: x, panels: across },
  y: { fold: y, panels: down },
})
