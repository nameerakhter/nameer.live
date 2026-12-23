import type { CaseStudy } from './portfolio-data'
import type { ShotName } from './story/player'

export type Chapter = {
  shot: ShotName
  line: string
  paper: string
  side: 'left' | 'right'
}

export const CHAPTERS: Record<CaseStudy['id'], Chapter> = {
  'apuni-sarkar': {
    shot: 'doors',
    line: 'The first village has a thousand doors. A letter must find the right one.',
    paper: 'bg-paper-cream',
    side: 'right',
  },
  'chat-forge': {
    shot: 'tree',
    line: 'Deeper in stands a tree that has read every page of the forest. Its birds repeat only what it knows.',
    paper: 'bg-paper-rose',
    side: 'left',
  },
  'ai-assistant': {
    shot: 'giant',
    line: 'On the pass sits a giant who looks things up before he answers.',
    paper: 'bg-paper-wheat',
    side: 'right',
  },
  'kumbh-2027': {
    shot: 'river',
    line: 'Then the valley fills. Everyone is coming to the river, and the bridges must hold.',
    paper: 'bg-paper-cream',
    side: 'left',
  },
  nhm: {
    shot: 'sundial',
    line: 'At the old observatory, every hour is counted.',
    paper: 'bg-paper-sky',
    side: 'right',
  },
  'stray-reporter': {
    shot: 'rain',
    line: 'Rain. Someone small has been waiting by the road.',
    paper: 'bg-paper-lamp',
    side: 'left',
  },
  research: {
    shot: 'mill',
    line: 'Two of them now. Inside the mill, one ball in the bearing is cracked, and the whole wheel can feel it.',
    paper: 'bg-paper-peach',
    side: 'right',
  },
}

export const projectAnchor = (id: string) => `work-${id}`
