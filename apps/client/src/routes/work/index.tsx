import { createFileRoute } from '@tanstack/react-router'

import { useSound } from '../-components/use-sound'

import { careerSearch } from './-components/career/career-search'
import { CareerSection } from './-components/career/career-section'
import { WorkHeader } from './-components/work-header'

export const Route = createFileRoute('/work/')({
  validateSearch: careerSearch,
  component: WorkPage,
})

function WorkPage() {
  const { view } = Route.useSearch()
  const sound = useSound()

  return (
    <div
      data-mode="live"
      className="story bg-paper-cream font-body text-ink antialiased"
    >
      <WorkHeader sound={sound} />
      <main>
        <h1 className="sr-only">Work of Nameer Akhter</h1>
        <CareerSection view={view} />
      </main>
    </div>
  )
}
