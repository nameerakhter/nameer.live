import { Link } from '@tanstack/react-router'
import { useRef } from 'react'

import { CASE_STUDIES } from './portfolio-data'
import { cue } from './sound/cues'
import { CHAPTERS, projectAnchor } from './story-data'
import { useReached } from './use-reached'

export function ChapterIndex() {
  const dialog = useRef<HTMLDialogElement>(null)
  const walking = useReached(projectAnchor(CASE_STUDIES[0].id))
  const close = () => dialog.current?.close()

  function openIndex() {
    dialog.current?.showModal()
    cue('page')
  }

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={openIndex}
        className={`${walking ? '' : 'portrait:hidden [@media(max-height:500px)]:hidden'} fixed top-14.5 left-3 isolate z-20 flex min-h-11 items-center gap-2 px-3 text-sm font-semibold underline-offset-4 hover:underline min-[30rem]:top-3 min-[30rem]:left-17 md:top-6 md:left-26 md:text-base`}
      >
        <span
          aria-hidden
          className="ink-box absolute inset-y-1 inset-x-0 -z-10 border-[2.5px] border-ink bg-paper-wheat"
        />
        <ListMark />
        Chapters
      </button>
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
              Open the projects page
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
        </div>
      </dialog>
    </>
  )
}

function ListMark() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden className="size-4">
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
