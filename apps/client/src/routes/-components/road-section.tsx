import { Caption } from './caption'
import { ChapterStill } from './chapter-still'
import { EXPERIENCE } from './portfolio-data'

type RoadSectionProps = {
  still: boolean
}

export function RoadSection({ still }: RoadSectionProps) {
  return (
    <section
      data-shot="road"
      data-step="0"
      aria-labelledby="road-title"
      className="road relative h-[330svh]"
    >
      <span id="experience" className="chapter-anchor absolute top-[25svh]" />
      <div className="sticky top-0 h-svh overflow-hidden">
        {still && <ChapterStill shot="road" />}
        <Caption className="absolute inset-x-4 bottom-5 md:inset-x-10 md:bottom-9 md:px-8 md:py-5">
          <h2
            id="road-title"
            className="font-display text-2xl/tight  md:text-3xl"
          >
            The road that led here
          </h2>
          <ol className="mt-2.5 grid gap-x-6 gap-y-2 md:mt-4 md:grid-cols-4">
            {EXPERIENCE.map((item, index) => (
              <li
                key={item.year}
                data-milestone={index}
                className="milestone flex items-baseline gap-3 md:block"
              >
                <span className="font-display text-xl md:text-2xl">
                  {item.year}
                </span>
                <span className="text-[15px] leading-snug md:block md:text-lg">
                  <strong className="font-semibold">{item.title}</strong>,{' '}
                  {item.place}
                </span>
              </li>
            ))}
          </ol>
        </Caption>
      </div>
    </section>
  )
}
