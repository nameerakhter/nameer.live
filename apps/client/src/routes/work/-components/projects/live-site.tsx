import { useState } from 'react'

import { bench } from './sound/world'

import { useMountEffect } from '@/hooks/use-mount-effect'

type LiveSiteProps = {
  site: { label: string; href: string }
  poster: string
  onPictures?: () => void
}

type LoadState = 'loading' | 'late' | 'shown'

const PATIENCE = 12_000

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

  return (
    <>
      <div className="viewer-body">
        <iframe
          src={site.href}
          title={`${site.label}, live site`}
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
          referrerPolicy="strict-origin-when-cross-origin"
          onLoad={() => setState('shown')}
          className="absolute inset-0 size-full bg-white"
        />
        {state === 'loading' && (
          <div className="absolute inset-0 grid place-items-center overflow-hidden bg-(--paper)">
            <img
              src={poster}
              alt=""
              className="absolute inset-0 size-full object-cover object-top opacity-25"
            />
            <p role="status" className="viewer-status relative">
              Loading the live site
            </p>
          </div>
        )}
        {state === 'late' && (
          <p
            role="status"
            className="viewer-status absolute inset-x-4 bottom-4 mx-auto w-fit"
          >
            This site is slow today.{' '}
            <a
              href={site.href}
              target="_blank"
              rel="noreferrer"
              className="ink-link font-semibold"
            >
              Open it in a new tab ↗
            </a>
            {onPictures && (
              <>
                {' '}
                or{' '}
                <button
                  type="button"
                  className="ink-link font-semibold"
                  onClick={onPictures}
                >
                  look at pictures
                </button>
              </>
            )}
          </p>
        )}
      </div>
      <p className="viewer-foot">
        This is the real site, running now. Is it empty? Use “Open the site”.
      </p>
    </>
  )
}
