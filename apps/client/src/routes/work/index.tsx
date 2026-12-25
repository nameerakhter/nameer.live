import { createFileRoute, useRouter } from '@tanstack/react-router'

import { useSound } from '../-components/use-sound'

import { ClimbSection } from './-components/career/climb-section'
import { ProjectsSection } from './-components/projects/projects-section'
import { WorkHeader } from './-components/work-header'

type WorkSearch = {
  project?: string
  find?: string
}

export const Route = createFileRoute('/work/')({
  validateSearch: ({ project, find }: Record<string, unknown>): WorkSearch => {
    if (typeof project === 'string') return { project }
    return typeof find === 'string' ? { find } : {}
  },
  component: WorkPage,
})

function WorkPage() {
  const { project, find } = Route.useSearch()
  const navigate = Route.useNavigate()
  const { history } = useRouter()
  const sound = useSound()

  return (
    <div className="font-body text-ink antialiased">
      <WorkHeader sound={sound} />
      <main>
        <ProjectsSection openId={project} onClose={() => history.back()} />
        <ClimbSection
          open={find}
          onOpen={(id) =>
            void navigate({ search: { find: id }, resetScroll: false })
          }
          onStep={(id) =>
            void navigate({
              search: { find: id },
              replace: true,
              resetScroll: false,
            })
          }
          onClose={() => history.back()}
        />
      </main>
    </div>
  )
}
