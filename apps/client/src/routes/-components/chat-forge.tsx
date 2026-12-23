import FloorSection from './floor-section'
import type { CaseStudy } from './portfolio-data'
import ProjectCopy from './project-copy'
import ScreenMat from './screen-mat'

type ChatForgeProps = {
  study: CaseStudy
}

export default function ChatForge({ study }: ChatForgeProps) {
  return (
    <FloorSection
      id={study.id}
      floor="bg-floor-pink text-ink"
      className="grid items-center gap-x-[6vw] gap-y-24 md:grid-cols-[1.1fr_1fr]"
    >
      <div
        data-crowd="bubble"
        className="px-10 pt-12 pb-14 md:px-[5vw] md:pt-[5vw] md:pb-[6vw]"
      >
        <ProjectCopy
          study={study}
          lead="Give it a website. It answers from those pages."
          className="project-paint"
        />
      </div>
      <ScreenMat
        title={study.title}
        images={study.images}
        frame="aspect-[1.74/1]"
      />
    </FloorSection>
  )
}
