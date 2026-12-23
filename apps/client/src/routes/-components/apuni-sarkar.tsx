import FloorSection from './floor-section'
import type { CaseStudy } from './portfolio-data'
import ProjectCopy from './project-copy'
import ScreenMat from './screen-mat'

type ApuniSarkarProps = {
  study: CaseStudy
}

export default function ApuniSarkar({ study }: ApuniSarkarProps) {
  return (
    <FloorSection
      id={study.id}
      floor="bg-floor-teal text-ink"
      className="grid gap-x-[5vw] gap-y-14 md:grid-cols-[0.72fr_1fr]"
    >
      <ProjectCopy
        study={study}
        lead="One queue for a whole state."
        className="project-paint"
      />
      <ScreenMat
        title={study.title}
        images={study.images}
        frame="aspect-[2/1]"
        isDoor
      />
      <div
        data-crowd="queue"
        aria-hidden
        className="relative h-[190px] crowd-off:hidden md:col-span-2 md:h-[23vw] md:max-h-[350px] md:min-h-[230px]"
      >
        <svg className="absolute inset-0 size-full overflow-visible">
          <path className="fill-none stroke-paint stroke-4 [stroke-linecap:round] max-md:stroke-[2.5]" />
        </svg>
      </div>
    </FloorSection>
  )
}
