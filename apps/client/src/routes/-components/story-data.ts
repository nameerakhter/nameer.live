import type { CaseStudy } from './portfolio-data'
import type { ShotName } from './story/player'

export type Chapter = {
  shot: ShotName
  line: string
  paper: string
}

export const CHAPTERS: Record<CaseStudy['id'], Chapter> = {
  taxida: {
    shot: 'taxi',
    line: 'One ring, and every taxi at the stand knows there is a booking. That is what I build at Taxida.',
    paper: 'bg-paper-mint',
  },
  'apuni-sarkar': {
    shot: 'doors',
    line: 'Think of each door as a government service. This portal has more than 1,000 of them, and over 1 crore people use it.',
    paper: 'bg-paper-cream',
  },
  'ai-assistant': {
    shot: 'giant',
    line: 'Ask him something and he checks the book before he answers. The assistant I built works the same way.',
    paper: 'bg-paper-wheat',
  },
  research: {
    shot: 'mill',
    line: 'One ball in this bearing is cracked. My research finds that fault from the vibration alone.',
    paper: 'bg-paper-peach',
  },
  nhm: {
    shot: 'sundial',
    line: 'This sundial counts hours. So does the training system I built: more than 50,000 of them.',
    paper: 'bg-paper-sky',
  },
  'chat-forge': {
    shot: 'tree',
    line: 'This tree has read every page of one website. Its birds answer visitors using only those pages.',
    paper: 'bg-paper-rose',
  },
  'kumbh-2027': {
    shot: 'river',
    line: 'Haridwar during the Kumbh, when pilgrims cross the Ganga on floating bridges. I worked on the platform that serves them.',
    paper: 'bg-paper-cream',
  },
  'stray-reporter': {
    shot: 'rain',
    line: 'A stray dog, waiting in the rain. I built an app so that anyone who sees one can call for help.',
    paper: 'bg-paper-lamp',
  },
}

export const projectAnchor = (id: string) => `work-${id}`
