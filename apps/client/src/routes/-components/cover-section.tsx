import { Caption } from './caption'
import { ChapterStill } from './chapter-still'
import { CASE_STUDIES } from './portfolio-data'
import { SoundInvitation } from './sound-button'
import { projectAnchor } from './story-data'
import type { SoundControl } from './use-sound'

type CoverSectionProps = {
  still: boolean
  sound: SoundControl
}

export function CoverSection({ still, sound }: CoverSectionProps) {
  return (
    <section id="top" data-shot="cover" className="relative h-[190svh]">
      <div className="sticky top-0 h-svh overflow-hidden">
        {still && <ChapterStill shot="cover" />}
        <h1 className="sr-only">
          Nameer Akhter, Lead Product Engineer at Taxida
        </h1>
        <Caption className="absolute bottom-6 left-4 max-w-78 md:bottom-10 md:left-10 md:max-w-xl">
          <p className="font-display text-2xl/tight  md:text-3xl">
            Lead Product Engineer at Taxida.
          </p>
          <p className="mt-1.5 text-[15px] leading-snug md:text-lg">
            Someone high in the hills has posted a letter. Walk it down through
            eight things I have built.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2.5">
            <SoundInvitation sound={sound} />
            <a
              href={`#${projectAnchor(CASE_STUDIES[0].id)}`}
              className="ink-link font-semibold"
            >
              Start walking ↓
            </a>
          </div>
        </Caption>
      </div>
    </section>
  )
}
