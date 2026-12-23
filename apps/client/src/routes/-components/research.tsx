import { useState } from 'react'

import FloorSection from './floor-section'
import type { CaseStudy } from './portfolio-data'
import ProjectCopy from './project-copy'
import ScreenMat from './screen-mat'

const GROUPS = [
  { label: 'Ball fault', disc: 'bg-crowd-red' },
  { label: 'Inner race fault', disc: 'bg-crowd-yellow' },
  { label: 'Outer race fault', disc: 'bg-crowd-blue' },
  { label: 'Normal', disc: 'bg-paint' },
] as const

type ResearchProps = {
  study: CaseStudy
  onSort: (sorted: boolean) => void
}

export default function Research({ study, onSort }: ResearchProps) {
  const [sorted, setSorted] = useState(true)

  return (
    <FloorSection
      id={study.id}
      floor="bg-floor-lilac text-ink"
      className="grid items-start gap-x-[4vw] gap-y-14 md:grid-cols-[0.85fr_1.15fr]"
    >
      <div className="contents md:grid md:gap-12">
        <ProjectCopy
          study={study}
          lead="Teach a machine to tell four crowds apart."
        >
          <button
            type="button"
            className="floor-button crowd-off:hidden"
            onClick={() => {
              setSorted(!sorted)
              onSort(!sorted)
            }}
          >
            {sorted ? 'Mix the crowd' : 'Sort the crowd'}
          </button>
        </ProjectCopy>
        <ScreenMat
          title={study.title}
          images={study.images}
          frame="aspect-[1.1/1]"
          className="max-md:order-last md:max-w-[520px]"
        />
      </div>
      <div
        data-crowd="sort"
        className="grid h-[460px] grid-cols-2 gap-2.5 md:h-[780px]"
      >
        {GROUPS.map(({ label, disc }) => (
          <p
            key={label}
            data-crowd-group
            className={`relative text-center text-lg font-bold transition-opacity duration-300 ${sorted ? '' : 'opacity-0'}`}
          >
            {label}
            <span
              aria-hidden
              className={`absolute top-1/2 left-1/2 hidden aspect-square w-1/2 max-w-[220px] -translate-1/2 rounded-full crowd-off:block ${disc}`}
            />
          </p>
        ))}
      </div>
    </FloorSection>
  )
}
