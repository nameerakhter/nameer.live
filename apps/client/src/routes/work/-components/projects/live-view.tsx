import { useState } from 'react'

import { post } from './sound/world'

import { useMountEffect } from '@/hooks/use-mount-effect'

import './live-view.css'

type LiveViewProps = {
  title: string
  site: string
  onClose: () => void
}

const SLOW_AFTER = 12_000

export function LiveView({ title, site, onClose }: LiveViewProps) {
  const [state, setState] = useState<'loading' | 'slow' | 'ready'>('loading')
  const address = new URL(site).host

  useMountEffect(function giveTheSiteTheStage() {
    post.cue('stamp')
    post.hush(1)
    return () => {
      post.hush(0)
      post.cue('photo')
    }
  })

  useMountEffect(function watchForSlowSite() {
    const timer = window.setTimeout(
      () => setState((now) => (now === 'loading' ? 'slow' : now)),
      SLOW_AFTER,
    )
    return () => window.clearTimeout(timer)
  })

  return (
    <div className="live absolute inset-0 z-10 flex flex-col bg-paper-cream">
      <div className="flex flex-wrap items-center gap-x-6 border-b-[2.5px] border-ink py-1.5 pr-18 pl-4 md:px-6">
        <p className="mr-auto w-full py-1.5 text-[15px] md:w-auto">
          <strong className="font-semibold">Live site: {address}</strong>
          <span className="hidden md:inline">
            . This is the real thing, so what you press here is real too.
          </span>
        </p>
        <a
          href={site}
          target="_blank"
          rel="noreferrer"
          className="ink-link py-2 font-semibold"
        >
          Open the site ↗
        </a>
        <button
          type="button"
          autoFocus
          onClick={onClose}
          className="ink-link py-2 font-semibold"
        >
          Back to the letter
        </button>
      </div>
      <div
        className={`relative min-h-0 flex-1 ${state === 'ready' ? 'bg-white' : ''}`}
      >
        <iframe
          src={site}
          title={`${title}, live site`}
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
          referrerPolicy="strict-origin-when-cross-origin"
          onLoad={() => setState('ready')}
          className="absolute inset-0 size-full border-0"
        />
        {state !== 'ready' && (
          <div
            role="status"
            className={`absolute flex flex-wrap items-baseline gap-x-5 border-[2.5px] border-ink bg-paper-lamp px-4 py-2.5 ${state === 'slow' ? 'inset-x-3 bottom-3' : 'bottom-3 left-3'}`}
          >
            {state === 'loading' ? (
              <p>Fetching {address}…</p>
            ) : (
              <>
                <p>
                  {address} is slow to answer. It can still arrive, or you can
                  go back to the pictures.
                </p>
                <button
                  type="button"
                  className="ink-link font-semibold"
                  onClick={onClose}
                >
                  Show the pictures
                </button>
              </>
            )}
          </div>
        )}
      </div>
      <button type="button" onClick={onClose} className="live-end">
        Leave the live site
      </button>
    </div>
  )
}
