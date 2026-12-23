import { useRef } from 'react'

import { Caption } from './caption'
import { CASE_STUDIES } from './portfolio-data'
import { projectAnchor } from './story-data'

export function StoryHeader() {
  const dialog = useRef<HTMLDialogElement>(null)
  const close = () => dialog.current?.close()

  return (
    <header className="fixed top-3 right-3 z-20 md:top-5 md:right-6">
      <Caption className="relative px-4! py-2!">
        <nav aria-label="Main" className="flex gap-4 font-semibold md:gap-6">
          <button
            type="button"
            className="underline-offset-4 hover:underline"
            onClick={() => dialog.current?.showModal()}
          >
            All work
          </button>
          <a href="#experience" className="underline-offset-4 hover:underline">
            Experience
          </a>
          <a href="#contact" className="underline-offset-4 hover:underline">
            Contact
          </a>
        </nav>
      </Caption>
      <dialog
        ref={dialog}
        aria-labelledby="index-title"
        onClick={(event) => event.target === event.currentTarget && close()}
        className="m-auto max-h-[92svh] w-[min(60rem,94vw)] max-w-none overflow-y-auto border-[3px] border-ink bg-paper-cream text-ink backdrop:bg-ink/80"
      >
        <div className="p-5 md:p-9">
          <div className="flex items-baseline justify-between gap-6">
            <h2 id="index-title" className="font-display text-3xl md:text-5xl">
              Seven stops
            </h2>
            <button
              type="button"
              className="ink-link font-semibold"
              onClick={close}
            >
              Close
            </button>
          </div>
          <ul className="mt-4 md:mt-6">
            {CASE_STUDIES.map((study) => (
              <li key={study.id} className="border-t-[2.5px] border-ink">
                <a
                  href={`#${projectAnchor(study.id)}`}
                  onClick={close}
                  className="group grid grid-cols-[5.5rem_1fr] items-center gap-4 py-3 md:grid-cols-[7rem_16rem_1fr] md:gap-6 md:py-2"
                >
                  <img
                    src={study.images[0].path}
                    alt=""
                    loading="lazy"
                    className="aspect-16/10 w-full border-2 border-ink object-cover object-top"
                  />
                  <span>
                    <span className="font-display block text-xl/tight  decoration-[3px] underline-offset-4 group-hover:underline md:text-2xl">
                      {study.title}
                    </span>
                    <span className="text-sm">{study.period}</span>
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
    </header>
  )
}
