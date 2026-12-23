import { createFileRoute } from '@tanstack/react-router'

import ContactSection from './-components/contact-section'
import ExperienceSection from './-components/experience-section'
import HeroSection from './-components/hero-section'
import { CASE_STUDIES } from './-components/portfolio-data'
import PortfolioHeader from './-components/portfolio-header'
import ProjectSection from './-components/project-section'
import { useSilk } from './-components/use-silk'

export const Route = createFileRoute('/')({
  component: PortfolioPage,
})

function PortfolioPage() {
  const { rootRef, canvasRef, isFlat } = useSilk()

  return (
    <div
      ref={rootRef}
      className="portfolio"
      data-print="hero"
      data-flat={isFlat}
    >
      {!isFlat && (
        <canvas ref={canvasRef} className="silk-canvas" aria-hidden="true" />
      )}
      <p className="loading-note font-poster text-lead">Unrolling the silk</p>
      <PortfolioHeader />
      <main>
        <HeroSection />
        {CASE_STUDIES.map((study) => (
          <ProjectSection key={study.id} study={study} isFlat={isFlat} />
        ))}
        <ExperienceSection />
        <ContactSection />
      </main>
    </div>
  )
}
