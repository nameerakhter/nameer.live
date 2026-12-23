import { useState } from 'react'

import FloorSection from './floor-section'
import type { CaseStudy } from './portfolio-data'
import ProjectCopy from './project-copy'

type StrayReporterProps = {
  study: CaseStudy
}

export default function StrayReporter({ study }: StrayReporterProps) {
  const [landing, ...screens] = study.images
  const [current, setCurrent] = useState(3)
  const front = screens[current]
  const back = screens[(current + 2) % screens.length]

  return (
    <FloorSection
      id={study.id}
      floor="bg-floor-grass text-ink"
      className="grid items-center gap-x-[3vw] gap-y-14 md:grid-cols-[0.95fr_1.2fr_0.8fr]"
    >
      <div className="grid gap-10">
        <ProjectCopy
          study={study}
          lead="This dog has followed you since the top of the page."
          className="project-paint"
        />
        <div data-solid className="mat max-w-[340px] overflow-hidden">
          <img
            src={landing.path}
            alt={landing.label}
            width={1424}
            height={822}
            loading="lazy"
            className="block h-auto w-full p-1.5"
          />
        </div>
      </div>
      <div
        data-crowd="ring"
        aria-hidden
        className="h-[340px] crowd-off:hidden md:h-[660px]"
      />
      <div data-solid className="grid gap-6">
        <div className="relative mx-auto aspect-[0.62] w-full max-w-[340px]">
          <img
            key={back.path}
            src={back.path}
            alt=""
            loading="lazy"
            className="phone absolute top-0 left-0 w-[62%] -rotate-5"
          />
          <img
            key={front.path}
            src={front.path}
            alt={front.label}
            loading="lazy"
            className="phone absolute right-0 bottom-0 w-[66%] rotate-4"
          />
        </div>
        <div
          role="group"
          aria-label={`${study.title} screens`}
          className="flex flex-wrap gap-x-4 gap-y-1"
        >
          {screens.map((screen, index) => (
            <button
              key={screen.path}
              type="button"
              aria-pressed={index === current}
              className="floor-tab"
              onClick={() => setCurrent(index)}
            >
              {screen.label}
            </button>
          ))}
        </div>
      </div>
    </FloorSection>
  )
}
