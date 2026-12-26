import { Caption } from './caption'
import { ChapterStill } from './chapter-still'
import { SoundInvitation } from './sound-button'

type CoverSectionProps = {
  still: boolean
}

export function CoverSection({ still }: CoverSectionProps) {
  return (
    <section id="top" data-shot="cover" className="relative h-[190svh]">
      <span id="walk" className="walk-anchor absolute top-[205svh]" />
      <div className="story-frame sticky top-0 h-svh">
        {still && <ChapterStill shot="cover" />}
        <h1 className="sr-only">
          Nameer Akhter, Lead Product Engineer at Taxida
        </h1>
        <Caption className="chapter-line absolute inset-x-4 bottom-6 max-md:px-4 max-md:py-2.5 md:inset-x-auto md:bottom-10 md:left-10 md:max-w-xl max-[22rem]:px-3! [@media(max-height:500px)]:bottom-4">
          <p className="font-display text-[min(1.3rem,4.7vw)]/tight md:text-3xl">
            Lead Product Engineer at Taxida.
          </p>
          <p className="mt-1 text-[min(0.9375rem,3.8vw)] leading-snug text-pretty md:mt-1.5 md:text-lg">
            Someone high in the hills has posted a letter. Walk it down through
            eight things I have built.
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 max-[22rem]:gap-x-2 md:mt-3 md:gap-x-6">
            <SoundInvitation />
            <a
              href="#walk"
              className="ink-link min-h-11 content-center font-semibold whitespace-nowrap max-md:text-[15px] max-[22rem]:text-[13px]"
            >
              Start walking ↓
            </a>
          </div>
        </Caption>
      </div>
    </section>
  )
}
