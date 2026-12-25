import { createFileRoute, useRouter } from '@tanstack/react-router'
import { useRef } from 'react'

import { useSound } from '../-components/use-sound'

import { ClimbSection } from './-components/career/climb-section'
import { usePageMeta } from './-components/use-page-meta'
import { WorkHeader } from './-components/work-header'

type WorkSearch = {
  find?: string
}

export const Route = createFileRoute('/work/')({
  validateSearch: (search: Record<string, unknown>): WorkSearch =>
    typeof search.find === 'string' ? { find: search.find } : {},
  head: () => ({
    meta: [{ title: 'The climb: Nameer Akhter’s career, drawn to scale' }],
  }),
  component: WorkPage,
})

function WorkPage() {
  const { find } = Route.useSearch()
  const navigate = Route.useNavigate()
  const { history } = useRouter()
  const opened = useRef(false)
  const sound = useSound()
  usePageMeta()

  function open(id: string, replace = false) {
    if (!replace) opened.current = true
    void navigate({ search: { find: id }, replace, resetScroll: false })
  }

  function close() {
    if (opened.current) history.back()
    else void navigate({ search: {}, replace: true, resetScroll: false })
    opened.current = false
  }

  return (
    <div className="font-body text-ink antialiased">
      <WorkHeader sound={sound} />
      <main>
        <ClimbSection
          open={find}
          onOpen={(id) => open(id)}
          onStep={(id) => open(id, true)}
          onClose={close}
        />
      </main>
    </div>
  )
}
