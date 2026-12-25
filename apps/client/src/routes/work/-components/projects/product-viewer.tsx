import { useRef, useState } from 'react'

import { cue } from '../../../-components/sound/cues'

import { LiveSite } from './live-site'
import { type Product, productAnchor } from './product-data'
import { Replay } from './replay'
import './viewer.css'

import { useMountEffect } from '@/hooks/use-mount-effect'

type ProductViewerProps = {
  product: Product
  onClose: () => void
}

export function ProductViewer({ product, onClose }: ProductViewerProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const { live, replay, title } = product
  const steps = replay.steps.length > 0
  const [view, setView] = useState<'live' | 'pictures'>(
    live ? 'live' : 'pictures',
  )
  const kind = view === 'live' ? 'Live site' : NAMES[replay.kind]

  useMountEffect(function openDialog() {
    const element = dialog.current
    const opener = document.activeElement
    element?.showModal()
    cue('page')
    return () => {
      element?.close()
      cue('page')
      const button =
        opener instanceof HTMLButtonElement
          ? opener
          : document.querySelector<HTMLElement>(
              `#${productAnchor(product.id)} .plate-button`,
            )
      button?.focus({ preventScroll: true })
    }
  })

  return (
    <dialog
      ref={dialog}
      aria-labelledby="viewer-title"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => event.target === event.currentTarget && onClose()}
      className="viewer font-body text-ink"
      style={{ '--paper': product.paper }}
    >
      <div className="viewer-sheet">
        <div className="viewer-bar">
          <h2
            id="viewer-title"
            className="font-display text-xl/tight md:text-3xl/tight"
          >
            {title}
          </h2>
          {live && steps ? (
            <div className="flex gap-1" role="group" aria-label="What to show">
              <button
                type="button"
                aria-pressed={view === 'live'}
                className="viewer-tab"
                onClick={() => setView('live')}
              >
                Live site
              </button>
              <button
                type="button"
                aria-pressed={view === 'pictures'}
                className="viewer-tab"
                onClick={() => setView('pictures')}
              >
                {NAMES[replay.kind]}
              </button>
            </div>
          ) : (
            <p className="font-medium">{kind}</p>
          )}
          {live && (
            <a
              href={live.href}
              target="_blank"
              rel="noreferrer"
              className="ink-link ml-auto font-semibold"
            >
              Open the site ↗
            </a>
          )}
          <button
            type="button"
            className="plate-button viewer-close"
            onClick={onClose}
          >
            Close
          </button>
        </div>
        {view === 'live' && live ? (
          <LiveSite
            site={live}
            poster={`/taken-apart/${product.id}.webp`}
            onPictures={steps ? () => setView('pictures') : undefined}
          />
        ) : (
          <Replay product={product} />
        )}
      </div>
    </dialog>
  )
}

const NAMES = { replay: 'Replay', pictures: 'Pictures' }
