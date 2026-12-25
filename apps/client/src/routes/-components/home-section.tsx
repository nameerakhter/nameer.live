import { useRef } from 'react'

import { Caption } from './caption'
import { ChapterStill } from './chapter-still'
import { CONTACT } from './portfolio-data'
import { StarButton } from './star-link'

type HomeSectionProps = {
  still: boolean
}

export function HomeSection({ still }: HomeSectionProps) {
  const anchor = useRef<HTMLSpanElement>(null)

  function bringIntoView(event: React.FocusEvent<HTMLElement>) {
    if (
      Number(event.currentTarget.style.getPropertyValue('--shown') || 1) < 0.5
    )
      anchor.current?.scrollIntoView()
  }

  return (
    <section
      data-shot="home"
      data-side={-1}
      aria-labelledby="home-title"
      onFocus={bringIntoView}
      className="chapter relative h-[230svh]"
    >
      <span ref={anchor} id="contact" className="absolute bottom-0 h-svh" />
      <div className="sticky top-0 h-svh overflow-hidden">
        {still && <ChapterStill shot="home" />}
        <Caption className="letter absolute inset-x-4 bottom-5 md:inset-x-auto md:bottom-auto md:left-[5vw] md:top-1/2 md:w-108 md:px-8 md:py-7">
          <h2
            id="home-title"
            className="font-display text-3xl leading-[1.05] md:text-5xl"
          >
            This letter is for you.
          </h2>
          <p className="mt-2.5 leading-snug md:mt-4 md:text-lg/normal ">
            Want to talk about work or a project? Write to me.
          </p>
          <p className="mt-3 md:mt-5 md:text-xl">
            <a
              href={`mailto:${CONTACT.email}`}
              className="ink-link font-semibold"
            >
              {CONTACT.email}
            </a>
          </p>
          <p className="mt-2.5 flex flex-wrap gap-x-6 gap-y-1 md:mt-3">
            <a
              href={CONTACT.github}
              target="_blank"
              rel="noreferrer"
              className="ink-link font-semibold"
            >
              GitHub ↗
            </a>
            <a
              href={CONTACT.linkedin}
              target="_blank"
              rel="noreferrer"
              className="ink-link font-semibold"
            >
              LinkedIn ↗
            </a>
            <a
              href={CONTACT.explainer}
              target="_blank"
              rel="noreferrer"
              className="ink-link font-semibold"
            >
              ML explainer ↗
            </a>
          </p>
          <p className="mt-3 md:mt-5">
            <StarButton />
          </p>
        </Caption>
      </div>
    </section>
  )
}
