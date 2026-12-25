import { useRef, useState } from 'react'

import { cue } from '../../../-components/sound/cues'

import { LiveSite } from './live-site'
import { LiveWarning } from './live-warning'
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
  const [view, setView] = useState<'live' | 'pictures'>('pictures')
  const [at, setAt] = useState(0)
  const [warned, setWarned] = useState(!live?.warning)
  const poster = `/taken-apart/${product.id}.webp`

  function step(index: number) {
    setAt(index)
    cue('page')
  }

  function onKeyDown({ key }: React.KeyboardEvent) {
    if (view === 'live') return
    if (key === 'ArrowRight' && at < replay.steps.length - 1) step(at + 1)
    if (key === 'ArrowLeft' && at) step(at - 1)
  }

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
      window.setTimeout(() => button?.focus({ preventScroll: true }), 60)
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
      onKeyDown={onKeyDown}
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
          {live ? (
            <div className="flex gap-1" role="group" aria-label="What to show">
              <button
                type="button"
                aria-pressed={view === 'pictures'}
                className="viewer-tab"
                onClick={() => setView('pictures')}
              >
                {NAMES[replay.kind]}
              </button>
              <button
                type="button"
                aria-pressed={view === 'live'}
                className="viewer-tab"
                onClick={() => setView('live')}
              >
                Live site
              </button>
            </div>
          ) : (
            <p className="font-medium">{NAMES[replay.kind]}</p>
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
          warned ? (
            <LiveSite
              site={live}
              poster={poster}
              onPictures={() => setView('pictures')}
            />
          ) : (
            <LiveWarning
              text={live.warning ?? ''}
              poster={poster}
              onContinue={() => setWarned(true)}
            />
          )
        ) : (
          <Replay replay={replay} at={at} onStep={step} />
        )}
      </div>
    </dialog>
  )
}

const NAMES = { replay: 'Replay', pictures: 'Pictures' }
