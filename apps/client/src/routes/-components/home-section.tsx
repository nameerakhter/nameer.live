import { useRef } from 'react'

import { Caption } from './caption'
import { ChapterStill } from './chapter-still'
import { CONTACT } from './portfolio-data'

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
      <div className="story-frame sticky top-0 h-svh">
        {still && <ChapterStill shot="home" />}
        <Caption className="letter absolute inset-x-4 bottom-5 mx-auto max-w-108 max-[22rem]:px-4 md:max-w-lg md:px-8 md:pt-7 md:pb-5 wide:inset-x-auto wide:bottom-auto wide:left-[5vw] wide:top-1/2 wide:w-108 short:inset-x-auto short:top-24 short:bottom-auto short:left-[5vw] short:w-90 short:px-5 short:py-3">
          <h2
            id="home-title"
            className="font-display text-3xl leading-[1.05] text-balance wide:text-wrap max-[24rem]:text-[1.65rem] max-[22rem]:text-2xl md:text-5xl short:text-[1.75rem]"
          >
            This letter is for you.
          </h2>
          <p className="mt-2.5 leading-snug text-balance md:mt-4 md:text-lg/normal md:text-wrap short:mt-1 short:text-base">
            Want to talk about work or a project? Write to me.
          </p>
          <p className="mt-1 md:mt-2.5 md:text-xl short:mt-0 short:text-base">
            <a
              href={`mailto:${CONTACT.email}`}
              className="ink-link inline-block py-[10px] font-semibold wrap-anywhere"
            >
              {CONTACT.email}
            </a>
          </p>
          <p className="flex flex-wrap justify-between gap-x-3 max-[22rem]:gap-x-2 md:justify-start md:gap-x-6 short:gap-x-4">
            <a
              href={CONTACT.github}
              target="_blank"
              rel="noreferrer"
              className="ink-link inline-block py-[10px] font-semibold max-[24rem]:text-[15px] max-[22rem]:text-[13px]"
            >
              GitHub ↗
            </a>
            <a
              href={CONTACT.linkedin}
              target="_blank"
              rel="noreferrer"
              className="ink-link inline-block py-[10px] font-semibold max-[24rem]:text-[15px] max-[22rem]:text-[13px]"
            >
              LinkedIn ↗
            </a>
            <a
              href={CONTACT.explainer}
              target="_blank"
              rel="noreferrer"
              className="ink-link inline-block py-[10px] font-semibold max-[24rem]:text-[15px] max-[22rem]:text-[13px]"
            >
              ML explainer ↗
            </a>
          </p>
        </Caption>
      </div>
    </section>
  )
}
