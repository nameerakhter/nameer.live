import { createFileRoute, useRouter } from '@tanstack/react-router'

import { useSound } from '../-components/use-sound'

import { ProjectsSection } from './-components/projects/projects-section'
import { WorkHeader } from './-components/work-header'

import { useMountEffect } from '@/hooks/use-mount-effect'

type WorkSearch = {
  project?: string
}

export const Route = createFileRoute('/work/')({
  validateSearch: ({ project }: Record<string, unknown>): WorkSearch =>
    typeof project === 'string' ? { project } : {},
  component: WorkPage,
})

function WorkPage() {
  const { project } = Route.useSearch()
  const navigate = Route.useNavigate()
  const { history } = useRouter()
  const sound = useSound()

  useMountEffect(function nameThePage() {
    const before = document.title
    document.title = 'The work of Nameer Akhter'
    return () => {
      document.title = before
    }
  })

  function closeProject(openedHere: boolean) {
    if (openedHere) history.back()
    else void navigate({ search: {}, replace: true, resetScroll: false })
  }

  return (
    <div className="font-body text-ink antialiased">
      <WorkHeader sound={sound} />
      <main>
        <ProjectsSection openId={project} onClose={closeProject} />
      </main>
    </div>
  )
}
