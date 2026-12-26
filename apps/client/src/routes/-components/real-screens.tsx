import { useRef, useState } from 'react'

import type { CaseStudy } from './portfolio-data'
import { cue } from './sound/cues'

type RealScreensProps = {
  study: CaseStudy
}

export function RealScreens({ study }: RealScreensProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(0)
  const { images } = study
  const image = images[open]

  function show() {
    setOpen(0)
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
    <>
      <button type="button" className="ink-link font-semibold" onClick={show}>
        <span className="slab-real">Real </span>screens
      </button>
      <dialog
        ref={dialog}
        aria-label={`${study.title} screens`}
        onKeyDown={onKeyDown}
        onClick={(event) =>
          event.target === event.currentTarget && event.currentTarget.close()
        }
        className="m-auto max-h-none max-w-none border-[3px] border-ink bg-paper-cream p-3 text-base text-ink backdrop:bg-ink/85 md:p-5"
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
    </>
  )
}
