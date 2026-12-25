import { createFileRoute } from '@tanstack/react-router'

import { useSound } from '../-components/use-sound'

import { ProjectsSection } from './-components/projects/projects-section'
import { WorkHeader } from './-components/work-header'

type WorkSearch = { open?: string }

export const Route = createFileRoute('/work/')({
  validateSearch: ({ open }): WorkSearch =>
    typeof open === 'string' ? { open } : {},
  head: () => ({ meta: [{ title: 'Work by Nameer Akhter, taken apart' }] }),
  component: WorkPage,
})

function WorkPage() {
  const sound = useSound()

  return (
    <div className="font-body text-ink antialiased">
      <WorkHeader sound={sound} />
      <main>
        <ProjectsSection />
      </main>
    </div>
  )
}
