import { createFileRoute } from '@tanstack/react-router'

import { useSound } from '../-components/use-sound'

import { ProjectsSection } from './-components/projects/projects-section'
import { WorkHeader } from './-components/work-header'

import { useMountEffect } from '@/hooks/use-mount-effect'

type WorkSearch = { open?: string }

const DESCRIPTION =
  'Nine products Nameer Akhter built or worked on, opened up layer by layer: what each one does, which parts are Nameer’s, and the real screens to try.'

export const Route = createFileRoute('/work/')({
  validateSearch: ({ open }): WorkSearch =>
    typeof open === 'string' ? { open } : {},
  head: () => ({ meta: [{ title: 'Work by Nameer Akhter, taken apart' }] }),
  component: WorkPage,
})

function WorkPage() {
  const sound = useSound()

  useMountEffect(function describePage() {
    const description = document.querySelector('meta[name="description"]')
    const canonical = document.querySelector('link[rel="canonical"]')
    const before = [
      description?.getAttribute('content') ?? '',
      canonical?.getAttribute('href') ?? '',
    ]
    description?.setAttribute('content', DESCRIPTION)
    canonical?.setAttribute('href', 'https://nameer.live/work')
    return () => {
      description?.setAttribute('content', before[0])
      canonical?.setAttribute('href', before[1])
    }
  })

  return (
    <div className="font-body text-ink antialiased">
      <WorkHeader sound={sound} />
      <main>
        <ProjectsSection />
      </main>
    </div>
  )
}
