import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'

import { usePhone } from './demos/use-phone'
import type { CaseStudy } from './portfolio-data'
import { cue } from './sound/cues'

const READABLE_WIDTH = 1400

type RealScreensProps = {
  study: CaseStudy
}

export function RealScreens({ study }: RealScreensProps) {
  const phone = usePhone()
  const dialog = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(0)
  const [largeWidth, setLargeWidth] = useState<number>()
  const { images } = study
  const image = images[open]

  function show() {
    setOpen(0)
    setLargeWidth(undefined)
    dialog.current?.showModal()
    cue('page')
  }

  function step(direction: number) {
    setOpen((open + direction + images.length) % images.length)
    setLargeWidth(undefined)
    cue('page')
  }

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key === 'ArrowRight') step(1)
    if (event.key === 'ArrowLeft') step(-1)
  }

  function toggleLarge(event: React.MouseEvent<HTMLButtonElement>) {
    const area = event.currentTarget
    const picture = area.querySelector('img')
    if (!picture) return
    const before = picture.getBoundingClientRect()
    const x = event.detail ? (event.clientX - before.x) / before.width : 0
    const y = event.detail ? (event.clientY - before.y) / before.height : 0
    const upright = picture.naturalWidth < picture.naturalHeight
    const next = upright ? READABLE_WIDTH / 2 : READABLE_WIDTH
    flushSync(() => setLargeWidth(largeWidth ? undefined : next))
    area.scrollTo(
      x * picture.offsetWidth - area.clientWidth / 2,
      y * picture.offsetHeight - area.clientHeight / 2,
    )
  }

  const picture = (
    <img
      key={image.path}
      src={image.path}
      alt={image.label}
      loading="lazy"
      style={{ width: largeWidth }}
      className="screens-picture max-h-[76svh] max-w-[86vw] border-[3px] border-ink object-contain"
    />
  )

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
        className="screens m-auto max-h-none max-w-none border-[3px] border-ink bg-paper-cream p-3 text-base text-ink backdrop:bg-ink/85 md:p-5"
      >
        {phone ? (
          <button
            type="button"
            aria-label={
              largeWidth ? 'Show the whole picture' : 'Make the picture larger'
            }
            data-large={largeWidth !== undefined}
            onClick={toggleLarge}
            className="screens-area"
          >
            {picture}
          </button>
        ) : (
          picture
        )}
        <div className="screens-foot mt-3 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
          <p className="text-pretty">
            {image.label}{' '}
            <span className="whitespace-nowrap">
              ({open + 1} of {images.length})
            </span>
            {phone && (
              <span className="block text-sm">
                {largeWidth
                  ? 'Drag to look around. Tap to go back.'
                  : 'Tap the picture to read it.'}
              </span>
            )}
          </p>
          <p className="flex gap-5 font-semibold">
            <button
              type="button"
              className="ink-link tap"
              onClick={() => step(-1)}
            >
              Previous
            </button>
            <button
              type="button"
              className="ink-link tap"
              onClick={() => step(1)}
            >
              Next
            </button>
            <button
              type="button"
              className="ink-link tap"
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
