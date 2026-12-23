import { BeatBlock } from './beat-block'
import { StillBackdrop } from './still-backdrop'
import type { WorldStatus } from './use-world'

import { cn } from '@/lib/utils'

type ComponentProps = { status: WorldStatus }

export function HeroChapter({ status }: ComponentProps) {
  return (
    <section id="top" data-chapter className="relative isolate">
      {status === 'failed' && <StillBackdrop name="top" />}
      <div data-moment>
        <div className="h-beat">
          <div className="sticky top-0 flex h-svh items-end px-gutter pb-12 text-shadow-well">
            <h1
              className={cn(
                'absolute inset-x-0 top-0 h-lvh transition-opacity duration-1500',
                status === 'loading' &&
                  'opacity-[calc(0.25+var(--loaded,0)*0.75)]',
                status === 'ready' && 'opacity-0',
              )}
            >
              <span className="sr-only">Muhammad Nameer Akhter</span>
              <span
                aria-hidden
                className="absolute top-[46%] left-1/2 -translate-x-1/2 translate-y-[-45.8%] font-display text-name-tall text-lamp landscape:top-[51.5%] landscape:left-[54.5%] landscape:text-name"
              >
                NAMEER
              </span>
            </h1>
            <div className="relative flex w-full flex-col items-start justify-between gap-x-8 gap-y-4 md:flex-row md:items-end">
              <p className="max-w-[23ch] text-lead text-balance">
                Software engineer building citizen services, payment rails and
                RAG agents.
              </p>
              <button
                type="button"
                popoverTarget="work-index"
                className="link cursor-pointer"
              >
                See all seven projects
              </button>
            </div>
          </div>
        </div>
        <BeatBlock place="low" side="right">
          <p className="max-w-[17ch] font-display text-line text-balance">
            A stepwell is public infrastructure. Everyone used it, every day,
            and it had to hold.
          </p>
        </BeatBlock>
      </div>
    </section>
  )
}
