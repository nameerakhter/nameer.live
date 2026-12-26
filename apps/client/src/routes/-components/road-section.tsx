import { Link } from '@tanstack/react-router'

import { Caption } from './caption'
import { ChapterStill } from './chapter-still'
import { EXPERIENCE } from './portfolio-data'

declare module 'react' {
  interface CSSProperties {
    '--milestone'?: number
  }
}

type RoadSectionProps = {
  still: boolean
}

export function RoadSection({ still }: RoadSectionProps) {
  return (
    <section
      data-shot="road"
      aria-labelledby="road-title"
      className="road relative h-[390svh]"
    >
      <span id="experience" className="chapter-anchor absolute top-[25svh]" />
      <div className="story-frame sticky top-0 h-svh">
        {still && <ChapterStill shot="road" />}
        <Caption className="road-card chapter-line absolute inset-x-4 bottom-5 max-[22rem]:px-4 md:inset-x-10 md:bottom-9 md:px-8 md:py-5 short:bottom-4 short:py-2.5">
          <div className="-mt-2 flex short:mt-0 short:justify-start flex-wrap items-center justify-between gap-x-3 md:mt-0 md:items-baseline md:gap-x-6">
            <h2
              id="road-title"
              className="font-display text-2xl/tight max-[22rem]:text-xl/tight md:text-3xl short:text-2xl"
            >
              How I got here
            </h2>
            <Link
              to="/work"
              hash="career"
              className="ink-link inline-block py-2.5 font-semibold max-[22rem]:text-sm md:-my-2 md:text-lg short:my-0 short:text-base"
            >
              See every job
              <span className="compact:sr-only"> up close</span>
            </Link>
          </div>
          <ol className="mt-1 grid gap-x-6 gap-y-2 md:mt-4 md:grid-cols-5 short:mt-0">
            {EXPERIENCE.map((item, index) => (
              <li
                key={item.year}
                style={{ '--milestone': index }}
                className="milestone flex items-baseline gap-3 md:block compact:flex"
              >
                <span className="font-display w-12 shrink-0 text-xl md:w-15 md:text-2xl short:w-12 short:text-xl">
                  {item.year}
                </span>
                <span className="text-[15px] leading-snug md:block md:text-base/snug">
                  <strong className="font-semibold compact:block">
                    {item.title}
                  </strong>
                  <span className="compact:hidden">, </span>
                  {item.place}
                  <span className="hidden compact:inline">, </span>
                  <span className="block text-sm compact:inline compact:whitespace-nowrap">
                    {item.period}
                  </span>
                </span>
              </li>
            ))}
          </ol>
        </Caption>
      </div>
    </section>
  )
}
