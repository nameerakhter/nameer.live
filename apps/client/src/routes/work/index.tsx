import { createFileRoute } from '@tanstack/react-router'

import { useSound } from '../-components/use-sound'

import { ProjectsSection } from './-components/projects/projects-section'
import { WorkHeader } from './-components/work-header'

type WorkSearch = { show?: string }

export const Route = createFileRoute('/work/')({
  validateSearch: ({ show }: Record<string, unknown>): WorkSearch =>
    typeof show === 'string' ? { show } : {},
  component: WorkPage,
})

function WorkPage() {
  const sound = useSound()

  return (
    <div className="font-body text-ink antialiased">
      <title>Work, Nameer Akhter</title>
      <WorkHeader sound={sound} />
      <main>
        <h1 className="sr-only">Work by Nameer Akhter</h1>
        <ProjectsSection />
      </main>
    </div>
  )
}
