import { createFileRoute } from '@tanstack/react-router'

import { ClosingChapter } from './-components/closing-chapter'
import { HeroChapter } from './-components/hero-chapter'
import { CASE_STUDIES } from './-components/portfolio-data'
import { ProjectChapter } from './-components/project-chapter'
import { SiteHeader } from './-components/site-header'
import { useWorld } from './-components/use-world'

import { cn } from '@/lib/utils'

export const Route = createFileRoute('/')({
  component: PortfolioPage,
})

function PortfolioPage() {
  const { pageRef, canvasRef, status } = useWorld()
  const still = status === 'failed'

  return (
    <div className="text-body">
      <canvas
        ref={canvasRef}
        aria-hidden
        className={cn(
          'fixed inset-x-0 top-0 h-lvh w-full transition-opacity duration-1500',
          status !== 'ready' && 'opacity-0',
        )}
      />
      <SiteHeader />
      <main ref={pageRef} className="relative overflow-x-clip">
        <HeroChapter status={status} />
        {CASE_STUDIES.map((project) => (
          <ProjectChapter key={project.id} project={project} still={still} />
        ))}
        <ClosingChapter still={still} />
      </main>
    </div>
  )
}
