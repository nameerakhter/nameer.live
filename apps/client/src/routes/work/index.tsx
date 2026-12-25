import { createFileRoute, useRouter } from '@tanstack/react-router'

import { useSound } from '../-components/use-sound'

import { ProjectsSection } from './-components/projects/projects-section'
import { WorkHeader } from './-components/work-header'

type WorkSearch = {
  project?: string
}

const DESCRIPTION =
  'Nine products built by Nameer Akhter, from taxi booking alerts to published research. Pick up a piece of post and it unfolds into the product.'

export const Route = createFileRoute('/work/')({
  validateSearch: ({ project }: Record<string, unknown>): WorkSearch =>
    typeof project === 'string' ? { project } : {},
  head: () => ({
    meta: [
      { title: 'The work of Nameer Akhter' },
      { name: 'description', content: DESCRIPTION },
    ],
  }),
  component: WorkPage,
})

function WorkPage() {
  const { project } = Route.useSearch()
  const navigate = Route.useNavigate()
  const { history } = useRouter()
  const sound = useSound()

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
