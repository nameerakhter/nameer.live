import { Link } from '@tanstack/react-router'
import { useRef } from 'react'

import { Caption } from './caption'
import { ChapterStill } from './chapter-still'
import type { CaseStudy } from './portfolio-data'
import { ProjectDemo } from './project-demo'
import { RealScreens } from './real-screens'
import { CHAPTERS, projectAnchor } from './story-data'

type ProjectSectionProps = {
  study: CaseStudy
  side: 'left' | 'right'
  still: boolean
}

export function ProjectSection({ study, side, still }: ProjectSectionProps) {
  const chapter = CHAPTERS[study.id]
  const anchor = useRef<HTMLSpanElement>(null)
  const right = side === 'right'

  function bringIntoView(event: React.FocusEvent<HTMLElement>) {
    const section = event.currentTarget
    if (Number(section.style.getPropertyValue('--shown') || 1) < 0.5)
      anchor.current?.scrollIntoView()
  }

  return (
    <section
      data-shot={chapter.shot}
      data-side={right ? 1 : -1}
      aria-labelledby={`${study.id}-title`}
      onFocus={bringIntoView}
      className="chapter relative h-[300svh]"
    >
      <span
        ref={anchor}
        id={projectAnchor(study.id)}
        className="chapter-anchor absolute top-[88svh]"
      />
      <div className="story-frame sticky top-0 h-svh">
        {still && <ChapterStill shot={chapter.shot} />}
        <Caption
          className={`chapter-line absolute inset-x-4 bottom-6 md:inset-x-auto md:bottom-10 md:max-w-76 ${right ? 'md:left-10' : 'md:right-10'}`}
        >
          <p className="text-base/snug text-balance md:text-lg">
            {chapter.line}
          </p>
        </Caption>
        <article
          data-panel
          className={`slab absolute isolate flex flex-col text-ink ${right ? 'slab-right' : 'slab-left'}`}
        >
          <span
            aria-hidden
            className={`slab-paper absolute inset-x-0 top-0 -z-10 ${chapter.paper}`}
          />
          <div className="slab-page relative flex min-h-0 flex-auto flex-col overflow-x-hidden overflow-y-auto">
            <h2
              id={`${study.id}-title`}
              className="slab-title font-display text-[1.9rem] leading-[1.02] text-balance wrap-break-word md:text-[clamp(2.4rem,4.2vw,4rem)]"
            >
              {study.title}
            </h2>
            <p className="slab-role mt-1.5 text-sm font-medium text-balance md:mt-2.5 md:text-base">
              {study.role}
            </p>
            <ProjectDemo id={study.id} />
            <p className="slab-scope max-w-[56ch] text-[15px] leading-snug text-pretty md:text-lg/normal">
              {study.scope}
            </p>
            <p className="slab-short mt-1 text-sm/snug text-pretty">
              {study.short}
            </p>
            <p className="slab-tags mt-2 hidden text-sm md:block">
              {study.tags.join(' · ')}
            </p>
            <div className="slab-links mt-2.5 flex flex-wrap content-start gap-x-6 gap-y-1 md:mt-4 md:text-lg">
              {study.links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="ink-link font-semibold"
                >
                  {link.label}
                  <span className="slab-arrow"> ↗</span>
                </a>
              ))}
              {study.images.length > 0 && <RealScreens study={study} />}
              <Link
                to="/work"
                search={{ project: study.id }}
                aria-label="More on this project"
                className="ink-link font-semibold"
              >
                More<span className="slab-more"> on this project</span>
              </Link>
            </div>
          </div>
        </article>
      </div>
    </section>
  )
}
