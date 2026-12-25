import {
  CASE_STUDIES,
  type WorkLink,
} from '../../../-components/portfolio-data'

import { REELS, type Reel } from './reels'

export type Show = Reel & {
  title: string
  role: string
  tags: readonly string[]
  links: readonly WorkLink[]
  print: { src: string; width: number; height: number }
}

const EXPLAINER = {
  title: 'ML Explainer',
  role: 'Personal project',
  tags: ['React 19', 'TypeScript', 'Vite', 'TanStack Router', 'Tailwind'],
  links: [
    { label: 'Code', href: 'https://github.com/nameerakhter/ml-explainer' },
  ],
}

export const SHOWS: readonly Show[] = REELS.map((reel) => {
  const study = CASE_STUDIES.find(({ id }) => id === reel.id) ?? EXPLAINER
  const { title, role, tags, links } = study
  return {
    ...reel,
    title,
    role,
    tags,
    links: linksOf(reel, links),
    print: {
      src: `/work/shows/print-${reel.id}.webp`,
      width: 1008,
      height: reel.id === 'research' ? 425 : 600,
    },
  }
})

function linksOf({ id, live }: Reel, links: readonly WorkLink[]) {
  if (id === 'stray-reporter') return []
  if (!live) return links
  const site = { label: 'Open the site', href: live.url }
  return [site, ...links.filter(({ label }) => label === 'Code')]
}

export const findShow = (id: string | undefined) =>
  SHOWS.find((show) => show.id === id)

export function nextShow(show: Show, direction = 1) {
  const index = SHOWS.indexOf(show) + direction
  return SHOWS[(index + SHOWS.length) % SHOWS.length]
}

export const leadsLive = ({ live }: Show) =>
  Boolean(live && !live.picturesFirst)

export function kindOf(show: Show) {
  if (leadsLive(show)) return 'Live site'
  return show.replay ? 'Replay' : 'Pictures'
}
