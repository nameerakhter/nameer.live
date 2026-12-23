import FloorSection from './floor-section'
import type { CaseStudy } from './portfolio-data'
import ProjectCopy from './project-copy'
import ScreenMat from './screen-mat'

type KumbhProps = {
  study: CaseStudy
}

export default function Kumbh({ study }: KumbhProps) {
  return (
    <FloorSection
      id={study.id}
      floor="bg-floor-clay text-ink"
      className="max-md:pr-14"
    >
      <ProjectCopy
        study={study}
        lead="Get a city of pilgrims across the river."
        className="project-paint md:max-w-[42%]"
      />
      <div
        data-crowd="river"
        aria-hidden
        className="my-28 h-[180px] crowd-off:bg-river md:mt-40 md:mb-48 md:h-[23vw] md:max-h-[330px]"
      />
      <ScreenMat
        title={study.title}
        images={study.images}
        frame="aspect-[2.2/1]"
        className="md:w-[62%]"
      />
    </FloorSection>
  )
}
