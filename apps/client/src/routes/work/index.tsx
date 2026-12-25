import { createFileRoute, useRouter } from '@tanstack/react-router'

import { useSound } from '../-components/use-sound'

import { ProjectsSection } from './-components/projects/projects-section'
import { WorkHeader } from './-components/work-header'

import { useMountEffect } from '@/hooks/use-mount-effect'

type WorkSearch = {
  project?: string
}

const BACK_TAKES = 400
const DESCRIPTION =
  'Nine products Nameer Akhter built or worked on, from taxi booking alerts to published research. Pick up a piece of post and it unfolds into the product.'

export const Route = createFileRoute('/work/')({
  validateSearch: ({ project }: Record<string, unknown>): WorkSearch =>
    typeof project === 'string' ? { project } : {},
  head: () => ({
    meta: [{ title: 'The work of Nameer Akhter' }],
  }),
  component: WorkPage,
})

function WorkPage() {
  const { project } = Route.useSearch()
  const navigate = Route.useNavigate()
  const { history } = useRouter()
  const sound = useSound()

  useMountEffect(function describeThePage() {
    const tag = document.querySelector<HTMLMetaElement>(
      'meta[name="description"]',
    )
    if (!tag) return
    const before = tag.content
    tag.content = DESCRIPTION
    return () => {
      tag.content = before
    }
  })

  function closeProject(canGoBack: boolean) {
    if (!canGoBack) {
      showTable()
      return
    }
    const letter = window.location.href
    history.back()
    window.setTimeout(() => {
      if (window.location.href === letter) showTable()
    }, BACK_TAKES)
  }

  function showTable() {
    void navigate({ search: {}, replace: true, resetScroll: false })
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
