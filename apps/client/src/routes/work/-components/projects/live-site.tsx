import { useState } from 'react'

import { bench } from './sound/world'

import { useMountEffect } from '@/hooks/use-mount-effect'

type LiveSiteProps = {
  site: { label: string; href: string }
  poster: string
  onPictures: () => void
}

type LoadState = 'loading' | 'late' | 'shown' | 'failed'

const PATIENCE = 12_000

const MESSAGES: Record<LoadState, string> = {
  loading: 'Loading the live site.',
  late: 'Still loading.',
  shown: 'This is the real site, running now.',
  failed: 'The live site is not here right now.',
}

export function LiveSite({ site, poster, onPictures }: LiveSiteProps) {
  const [state, setState] = useState<LoadState>('loading')

  useMountEffect(function giveTheSiteTheStage() {
    bench.hush(1)
    return () => bench.hush(0)
  })

  useMountEffect(function noticeSlowSite() {
    const timer = window.setTimeout(
      () => setState((now) => (now === 'loading' ? 'late' : now)),
      PATIENCE,
    )
    return () => window.clearTimeout(timer)
  })

  useMountEffect(function noticeDeadSite() {
    const abort = new AbortController()
    fetch(site.href, {
      mode: 'no-cors',
      credentials: 'omit',
      signal: abort.signal,
    }).catch(() => {
      if (!abort.signal.aborted) setState('failed')
    })
    return () => abort.abort()
  })

  return (
    <>
      <div className="viewer-body">
        {state !== 'failed' && (
          <iframe
            src={site.href}
            title={`${site.label}, live site`}
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
            referrerPolicy="strict-origin-when-cross-origin"
            onLoad={() => setState((now) => (now === 'failed' ? now : 'shown'))}
            className="absolute inset-0 size-full bg-white"
          />
        )}
        {(state === 'loading' || state === 'failed') && (
          <div className="absolute inset-0 grid place-items-center overflow-hidden bg-(--paper) p-4">
            <img
              src={poster}
              alt=""
              className="absolute inset-0 size-full object-cover object-top opacity-25"
            />
            <div className="viewer-status relative">
              <p>{MESSAGES[state]}</p>
              {state === 'failed' && (
                <button
                  type="button"
                  className="plate-button mt-3"
                  onClick={onPictures}
                >
                  Look at the pictures
                </button>
              )}
            </div>
          </div>
        )}
      </div>
      <p
        role="status"
        className="viewer-foot flex flex-wrap items-center gap-x-5"
      >
        {MESSAGES[state]}
        {state === 'late' && (
          <button
            type="button"
            className="ink-link py-2 font-semibold"
            onClick={onPictures}
          >
            Look at the pictures
          </button>
        )}
      </p>
    </>
  )
}
