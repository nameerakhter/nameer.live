import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { flushSync } from 'react-dom'

import { ChapterIndex } from './-components/chapter-index'
import { CoverSection } from './-components/cover-section'
import { HomeSection } from './-components/home-section'
import { CASE_STUDIES } from './-components/portfolio-data'
import { ProjectSection } from './-components/project-section'
import { RoadSection } from './-components/road-section'
import type { ShotName } from './-components/story/player'
import { StoryCanvas } from './-components/story-canvas'
import { CHAPTERS } from './-components/story-data'

export const Route = createFileRoute('/')({
  component: PortfolioPage,
})

function PortfolioPage() {
  const [lost, setLost] = useState(prefersStill)
  const [drawn, setDrawn] = useState<readonly ShotName[]>([])
  const live = drawn.length > 0
  const still = (shot: ShotName) => lost || !drawn.includes(shot)

  /** The page gets shorter, so it scrolls back to the section on screen. */
  function showStills() {
    const middle = window.innerHeight / 2
    const section = [...document.querySelectorAll('[data-shot]')]
      .reverse()
      .find((element) => element.getBoundingClientRect().top <= middle)
    flushSync(() => setLost(true))
    const place = section?.querySelector('.chapter-anchor') ?? section
    place?.scrollIntoView()
  }

  return (
    <div
      data-mode={lost ? 'still' : live ? 'live' : 'loading'}
      className="story font-body text-ink antialiased"
    >
      {!lost && (
        <StoryCanvas
          onDrawn={(shot) => setDrawn((shots) => [...shots, shot])}
          onLost={showStills}
        />
      )}
      <ChapterIndex />
      <main className="relative">
        <CoverSection still={still('cover')} />
        {CASE_STUDIES.map((study, index) => (
          <ProjectSection
            key={study.id}
            study={study}
            side={index % 2 ? 'right' : 'left'}
            still={still(CHAPTERS[study.id].shot)}
          />
        ))}
        <RoadSection still={still('road')} />
        <HomeSection still={still('home')} />
      </main>
    </div>
  )
}

const prefersStill = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches
