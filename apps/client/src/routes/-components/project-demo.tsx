import { BearingDemo } from './demos/bearing-demo'
import { BookDemo } from './demos/book-demo'
import { CalendarDemo } from './demos/calendar-demo'
import { DoorsDemo } from './demos/doors-demo'
import { MapDemo } from './demos/map-demo'
import { OperatorDemo } from './demos/operator-demo'
import { RescueDemo } from './demos/rescue-demo'
import { WebsiteDemo } from './demos/website-demo'
import type { CaseStudy } from './portfolio-data'

const DEMOS: Record<CaseStudy['id'], React.ComponentType> = {
  taxida: OperatorDemo,
  'apuni-sarkar': DoorsDemo,
  'chat-forge': WebsiteDemo,
  'ai-assistant': BookDemo,
  'kumbh-2027': MapDemo,
  nhm: CalendarDemo,
  'stray-reporter': RescueDemo,
  research: BearingDemo,
}

type ProjectDemoProps = {
  id: CaseStudy['id']
}

export function ProjectDemo({ id }: ProjectDemoProps) {
  const Demo = DEMOS[id]
  return <Demo />
}
