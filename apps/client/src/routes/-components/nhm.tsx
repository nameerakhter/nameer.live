import FloorSection from './floor-section'
import type { CaseStudy } from './portfolio-data'
import ProjectCopy from './project-copy'
import ScreenMat from './screen-mat'

type NhmProps = {
  study: CaseStudy
}

export default function Nhm({ study }: NhmProps) {
  return (
    <FloorSection
      id={study.id}
      floor="bg-floor-slate text-paint"
      className="grid items-start gap-x-[6vw] gap-y-16 md:grid-cols-[0.8fr_1fr]"
    >
      <ProjectCopy
        study={study}
        lead="Class is in session. Everyone is counted."
      />
      <div className="grid gap-10">
        <ScreenMat
          title={study.title}
          images={study.images}
          frame="aspect-[2.2/1]"
        />
        <div
          data-crowd="classroom"
          aria-hidden
          className="h-[260px] crowd-off:hidden md:h-[400px]"
        />
      </div>
    </FloorSection>
  )
}
