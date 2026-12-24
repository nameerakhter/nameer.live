import { useRef, useState } from 'react'

import type { CaseStudy } from './portfolio-data'
import { cue } from './sound/cues'

type FilmStripProps = {
  study: CaseStudy
}

export function FilmStrip({ study }: FilmStripProps) {
  const strip = useRef<HTMLUListElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(0)
  const { images } = study
  const image = images[open]

  function slide(direction: number) {
    const list = strip.current
    list?.scrollBy({
      left: direction * list.clientWidth * 0.8,
      behavior: 'smooth',
    })
  }

  function show(index: number) {
    setOpen(index)
    dialog.current?.showModal()
    cue('page')
  }

  function step(direction: number) {
    setOpen((open + direction + images.length) % images.length)
    cue('page')
  }

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key === 'ArrowRight') step(1)
    if (event.key === 'ArrowLeft') step(-1)
  }

  return (
    <div className="my-3 flex min-h-0 flex-1 flex-col md:my-5 md:max-h-[21.5vw]">
      <ul
        ref={strip}
        className="film flex min-h-0 flex-1 snap-x gap-3 overflow-x-auto overscroll-x-contain md:gap-4"
      >
        {images.map((item, index) => (
          <li key={item.path} className="h-full shrink-0 snap-start">
            <button
              type="button"
              onClick={() => show(index)}
              aria-label={`Enlarge: ${item.label}`}
              className="block h-full cursor-zoom-in border-[3px] border-ink bg-ink focus-visible:outline-offset-[-7px]"
            >
              <img
                src={item.path}
                alt={item.label}
                loading="lazy"
                className="h-full w-auto max-w-[78vw] object-cover object-top-left md:max-w-none"
              />
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-2 hidden items-baseline justify-between text-sm md:flex">
        <span>{images.length} pictures. Press one to enlarge it.</span>
        <span className="flex gap-4 font-semibold">
          <button type="button" className="ink-link" onClick={() => slide(-1)}>
            Back
          </button>
          <button type="button" className="ink-link" onClick={() => slide(1)}>
            More
          </button>
        </span>
      </div>
      <dialog
        ref={dialog}
        aria-label={`${study.title} pictures`}
        onKeyDown={onKeyDown}
        onClick={(event) =>
          event.target === event.currentTarget && event.currentTarget.close()
        }
        className="m-auto max-h-none max-w-none border-[3px] border-ink bg-paper-cream p-3 text-ink backdrop:bg-ink/85 md:p-5"
      >
        <img
          src={image.path}
          alt={image.label}
          loading="lazy"
          className="max-h-[76svh] max-w-[86vw] border-[3px] border-ink object-contain"
        />
        <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
          <p>
            {image.label} ({open + 1} of {images.length})
          </p>
          <p className="flex gap-5 font-semibold">
            <button type="button" className="ink-link" onClick={() => step(-1)}>
              Previous
            </button>
            <button type="button" className="ink-link" onClick={() => step(1)}>
              Next
            </button>
            <button
              type="button"
              className="ink-link"
              onClick={() => dialog.current?.close()}
            >
              Close
            </button>
          </p>
        </div>
      </dialog>
    </div>
  )
}
