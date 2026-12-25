import { createFileRoute } from '@tanstack/react-router'

import { useSound } from '../-components/use-sound'

import { describePage } from './-components/describe-page'
import { ProjectsSection } from './-components/projects/projects-section'
import { WorkHeader } from './-components/work-header'

import { useMountEffect } from '@/hooks/use-mount-effect'

type WorkSearch = { show?: string }

export const Route = createFileRoute('/work/')({
  validateSearch: ({ show }: Record<string, unknown>): WorkSearch =>
    typeof show === 'string' ? { show } : {},
  component: WorkPage,
})

function WorkPage() {
  const sound = useSound()
  useMountEffect(describePage)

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
