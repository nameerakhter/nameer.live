import { Link } from '@tanstack/react-router'
import { useRef } from 'react'

import { CASE_STUDIES } from './portfolio-data'
import { cue } from './sound/cues'
import { CHAPTERS, projectAnchor } from './story-data'
import { useReached } from './use-reached'

export function ChapterIndex() {
  const dialog = useRef<HTMLDialogElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const walking = useReached(projectAnchor(CASE_STUDIES[0].id))
  const close = () => dialog.current?.close()

  function openIndex() {
    dialog.current?.showModal()
    title.current?.focus()
    cue('page')
  }

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={openIndex}
        className={`${walking ? '' : 'portrait:hidden [@media(max-height:500px)]:hidden'} fixed top-14.5 left-3 isolate z-20 flex min-h-11 items-center gap-2 px-3 text-sm font-semibold underline-offset-4 hover:underline max-[34rem]:w-11.5 max-[34rem]:justify-center max-[34rem]:px-0 min-[34rem]:top-3 min-[34rem]:left-17 md:top-6 md:left-26 md:text-base`}
      >
        <span
          aria-hidden
          className="ink-box absolute inset-y-1 inset-x-0 -z-10 border-[2.5px] border-ink bg-paper-wheat"
        />
        <ListMark />
        <span className="max-[34rem]:sr-only">Chapters</span>
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="index-title"
        onClose={() => cue('page')}
        onClick={(event) => event.target === event.currentTarget && close()}
        className="m-auto max-h-[92svh] w-[min(70rem,94vw)] max-w-none overflow-y-auto border-[3px] border-ink bg-paper-cream text-ink backdrop:bg-ink/80"
      >
        <div className="p-5 md:p-9">
          <div className="sticky top-0 z-10 -mx-5 -mt-5 flex flex-wrap items-center justify-between gap-x-6 bg-paper-cream px-5 pt-3 pb-1 md:static md:m-0 md:items-baseline md:p-0">
            <h2
              ref={title}
              id="index-title"
              tabIndex={-1}
              className="font-display text-3xl outline-none max-[22rem]:text-[1.7rem] md:text-5xl"
            >
              Eight projects
            </h2>
            <button
              type="button"
              className="ink-link min-h-11 font-semibold md:min-h-0"
              onClick={close}
            >
              Close
            </button>
          </div>
          <p className="mt-1 leading-snug md:mt-4 md:text-lg md:leading-normal">
            <Link
              to="/work"
              className="ink-link relative font-semibold before:absolute before:inset-x-0 before:-inset-y-2.5"
            >
              Open the projects page
            </Link>{' '}
            to try the real products and see my career.
          </p>
          <ul className="mt-3 md:mt-6">
            {CASE_STUDIES.map((study) => (
              <li key={study.id} className="border-t-[2.5px] border-ink">
                <a
                  href={`#${projectAnchor(study.id)}`}
                  onClick={close}
                  className="group grid grid-cols-[min(5.5rem,28%)_1fr] items-center gap-4 py-1.5 md:grid-cols-[6rem_22rem_1fr] md:gap-6 md:py-2"
                >
                  <img
                    src={`/story/${CHAPTERS[study.id].shot}-thumb.webp`}
                    alt=""
                    loading="lazy"
                    className="aspect-16/10 w-full border-2 border-ink object-cover"
                  />
                  <span className="min-w-0 wrap-break-word">
                    <span className="font-display block text-xl/tight  decoration-[3px] underline-offset-4 group-hover:underline md:text-2xl">
                      {study.title}
                    </span>
                    <span className="block text-sm/tight text-balance md:inline md:text-sm">
                      {study.role}
                    </span>
                  </span>
                  <span className="hidden text-[15px] leading-snug md:block">
                    {study.scope}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </dialog>
    </>
  )
}

function ListMark() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden className="size-4 max-[34rem]:size-5">
      <path
        d="M2 4.2h.2M2 10h.2M2 15.8h.2M7 4.4l11-.5M7 10l10.6.2M7 15.6l11 .4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
    </svg>
  )
}
