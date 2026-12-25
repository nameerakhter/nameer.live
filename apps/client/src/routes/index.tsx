import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'

import { CoverSection } from './-components/cover-section'
import { HomeSection } from './-components/home-section'
import { CASE_STUDIES } from './-components/portfolio-data'
import { ProjectSection } from './-components/project-section'
import { RoadSection } from './-components/road-section'
import { StoryCanvas, type StoryMode } from './-components/story-canvas'
import { StoryHeader } from './-components/story-header'
import { useSound } from './-components/use-sound'

export const Route = createFileRoute('/')({
  component: PortfolioPage,
})

function PortfolioPage() {
  const [mode, setMode] = useState<StoryMode>('loading')
  const sound = useSound()
  const still = mode === 'still'

  return (
    <div data-mode={mode} className="story font-body text-ink antialiased">
      <StoryCanvas mode={mode} onModeChange={setMode} />
      <StoryHeader sound={sound} />
      <main className="relative">
        <CoverSection still={mode !== 'live'} sound={sound} />
        {CASE_STUDIES.map((study, index) => (
          <ProjectSection
            key={study.id}
            study={study}
            side={index % 2 ? 'right' : 'left'}
            still={still}
          />
        ))}
        <RoadSection still={still} />
        <HomeSection still={still} />
      </main>
    </div>
  )
}
