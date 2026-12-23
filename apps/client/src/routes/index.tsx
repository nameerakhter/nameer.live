import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'

import { CoverSection } from './-components/cover-section'
import { HomeSection } from './-components/home-section'
import { CASE_STUDIES } from './-components/portfolio-data'
import { ProjectSection } from './-components/project-section'
import { RoadSection } from './-components/road-section'
import { StoryCanvas, type StoryMode } from './-components/story-canvas'
import { StoryHeader } from './-components/story-header'

export const Route = createFileRoute('/')({
  component: PortfolioPage,
})

function PortfolioPage() {
  const [mode, setMode] = useState<StoryMode>('loading')
  const still = mode === 'still'

  return (
    <div data-mode={mode} className="story font-body text-ink antialiased">
      <StoryCanvas mode={mode} onModeChange={setMode} />
      <StoryHeader />
      <main className="relative">
        <CoverSection still={mode !== 'live'} />
        {CASE_STUDIES.map((study) => (
          <ProjectSection key={study.id} study={study} still={still} />
        ))}
        <RoadSection still={still} />
        <HomeSection still={still} />
      </main>
    </div>
  )
}
