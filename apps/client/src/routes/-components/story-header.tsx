import { Link } from '@tanstack/react-router'
import { useRef } from 'react'

import { Caption } from './caption'
import { CASE_STUDIES } from './portfolio-data'
import { cue } from './sound/cues'
import { SoundButton } from './sound-button'
import { StarButton, StarLink } from './star-link'
import { CHAPTERS, projectAnchor } from './story-data'
import type { SoundControl } from './use-sound'

type StoryHeaderProps = {
  sound: SoundControl
}

export function StoryHeader({ sound }: StoryHeaderProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const close = () => dialog.current?.close()

  function openIndex() {
    dialog.current?.showModal()
    cue('page')
  }

  return (
    <header className="pointer-events-none fixed inset-x-3 top-3 z-20 flex items-start justify-between *:pointer-events-auto md:inset-x-6 md:top-5">
      <Caption className="relative shrink-0 px-1.5! py-1! md:px-2.5! md:py-1.5!">
        <a href="#top" className="block">
          <img
            src="/logo/mark.svg"
            alt="Nameer, back to the start"
            width={46}
            height={48}
            className="h-9 w-auto md:h-12"
          />
        </a>
      </Caption>
      <Caption className="relative py-0! pr-0.5! pl-3! md:pr-2! md:pl-4!">
        <nav
          aria-label="Main"
          className="flex items-center gap-3 text-[15px] font-semibold whitespace-nowrap max-[26rem]:gap-2 max-[26rem]:text-[13px] max-[23.99rem]:gap-3 max-[23.99rem]:text-sm max-[21rem]:gap-2 max-[21rem]:text-[13px] md:gap-6 md:text-base"
        >
          <Link
            to="/work"
            className="underline-offset-4 hover:underline max-[23.99rem]:hidden"
          >
            Work
          </Link>
          <button
            type="button"
            className="underline-offset-4 hover:underline"
            onClick={openIndex}
          >
            Chapters
          </button>
          <a href="#experience" className="underline-offset-4 hover:underline">
            Experience
          </a>
          <a href="#contact" className="underline-offset-4 hover:underline">
            Contact
          </a>
          <StarLink />
          <SoundButton sound={sound} />
        </nav>
      </Caption>
      <dialog
        ref={dialog}
        aria-labelledby="index-title"
        onClose={() => cue('page')}
        onClick={(event) => event.target === event.currentTarget && close()}
        className="m-auto max-h-[92svh] w-[min(70rem,94vw)] max-w-none overflow-y-auto border-[3px] border-ink bg-paper-cream text-ink backdrop:bg-ink/80"
      >
        <div className="p-5 md:p-9">
          <div className="flex items-baseline justify-between gap-6">
            <h2 id="index-title" className="font-display text-3xl md:text-5xl">
              Eight projects
            </h2>
            <button
              type="button"
              className="ink-link font-semibold"
              onClick={close}
            >
              Close
            </button>
          </div>
          <p className="mt-3 md:mt-4 md:text-lg">
            <Link to="/work" className="ink-link font-semibold">
              Open the work page
            </Link>{' '}
            to try the real products and see my career.
          </p>
          <ul className="mt-4 md:mt-6">
            {CASE_STUDIES.map((study) => (
              <li key={study.id} className="border-t-[2.5px] border-ink">
                <a
                  href={`#${projectAnchor(study.id)}`}
                  onClick={close}
                  className="group grid grid-cols-[5.5rem_1fr] items-center gap-4 py-3 md:grid-cols-[6rem_22rem_1fr] md:gap-6 md:py-2"
                >
                  <img
                    src={`/story/${CHAPTERS[study.id].shot}-thumb.webp`}
                    alt=""
                    loading="lazy"
                    className="aspect-16/10 w-full border-2 border-ink object-cover"
                  />
                  <span>
                    <span className="font-display block text-xl/tight  decoration-[3px] underline-offset-4 group-hover:underline md:text-2xl">
                      {study.title}
                    </span>
                    <span className="text-sm">{study.role}</span>
                  </span>
                  <span className="col-span-2 text-[15px] leading-snug md:col-span-1">
                    {study.scope}
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <p className="border-t-[2.5px] border-ink pt-5">
            <StarButton />
          </p>
        </div>
      </dialog>
    </header>
  )
}
