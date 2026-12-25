import { createFileRoute, useRouter } from '@tanstack/react-router'

import { useSound } from '../-components/use-sound'

import { ClimbSection } from './-components/career/climb-section'
import { climb } from './-components/career/sound/climb'
import { Crossing } from './-components/crossing/crossing'
import { ProjectsSection } from './-components/projects/projects-section'
import { WorkHeader } from './-components/work-header'

import './-components/work.css'

declare module '@tanstack/react-router' {
  interface HistoryState {
    fromPage?: boolean
  }
}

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

  function close() {
    if (history.location.state.fromPage) return stepBack()
    void navigate({ search: {}, replace: true, resetScroll: false })
  }

  return (
    <div className="work-page font-body text-ink antialiased">
      <WorkHeader sound={sound} />
      <main>
        <ProjectsSection
          openId={project}
          covered={find !== undefined}
          onClose={close}
        />
        <div ref={climb.attach}>
          <Crossing />
          <ClimbSection
            open={find}
            onOpen={(id) =>
              void navigate({
                search: { find: id },
                state: { fromPage: true },
                resetScroll: false,
              })
            }
            onStep={(id) =>
              void navigate({
                search: { find: id },
                replace: true,
                state: true,
                resetScroll: false,
              })
            }
            onClose={close}
          />
        </div>
      </main>
    </div>
  )
}

function stepBack() {
  const pages = 'navigation' in window ? window.navigation : undefined
  const before = pages?.entries()[(pages.currentEntry?.index ?? 0) - 1]
  if (before) pages?.traverseTo(before.key)
  else window.history.back()
}
