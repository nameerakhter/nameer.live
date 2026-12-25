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
      <div className="sticky top-0 h-svh overflow-hidden">
        {still && <ChapterStill shot={chapter.shot} />}
        <div
          className={`chapter-line absolute bottom-6 max-w-sm px-4 md:bottom-10 md:px-10 ${right ? 'left-0' : 'right-0'}`}
        >
          <Caption>
            <p className="text-base/snug  md:text-lg">{chapter.line}</p>
          </Caption>
        </div>
        <article
          className={`slab absolute isolate flex flex-col text-ink ${right ? 'slab-right' : 'slab-left'}`}
        >
          <span
            aria-hidden
            className={`slab-paper absolute inset-0 -z-10 ${chapter.paper}`}
          />
          <h2
            id={`${study.id}-title`}
            className="slab-title font-display text-[1.9rem] leading-[1.02] text-balance md:text-[clamp(2.4rem,4.2vw,4rem)]"
          >
            {study.title}
          </h2>
          <p className="mt-1.5 text-sm font-medium md:mt-2.5 md:text-base">
            {study.role}
          </p>
          <ProjectDemo id={study.id} />
          <p className="slab-scope max-w-[56ch] text-[15px] leading-snug md:text-lg/normal">
            {study.scope}
          </p>
          <p className="slab-tags mt-2 hidden text-sm md:block">
            {study.tags.join(' · ')}
          </p>
          <div className="mt-2.5 flex flex-wrap content-start gap-x-6 gap-y-1 md:mt-4 md:text-lg">
            {study.links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className="ink-link font-semibold"
              >
                {link.label} ↗
              </a>
            ))}
            {study.images.length > 0 && <RealScreens study={study} />}
            <Link
              to="/work"
              search={{ project: study.id }}
              className="ink-link font-semibold"
            >
              More on this project
            </Link>
          </div>
        </article>
      </div>
    </section>
  )
}
