import { useState } from 'react'

import { post } from './sound/world'

import { useMountEffect } from '@/hooks/use-mount-effect'

import './live-view.css'

type LiveViewProps = {
  title: string
  site: string
  savesFiles?: boolean
  onClose: () => void
}

const SANDBOX = 'allow-scripts allow-same-origin allow-forms allow-popups'
const SLOW_AFTER = 12_000

const WORDS = {
  waiting: 'Fetching the live site…',
  slow: 'The site has not answered yet',
  failed: 'The live site did not load',
} as const

export function LiveView({ title, site, savesFiles, onClose }: LiveViewProps) {
  const [answer, setAnswer] = useState<'waiting' | 'slow' | 'here' | 'failed'>(
    'waiting',
  )
  const [loaded, setLoaded] = useState(false)
  const address = new URL(site).host

  useMountEffect(function giveTheSiteTheStage() {
    post.cue('stamp')
    post.hush(1)
    return () => {
      post.hush(0)
      post.cue('photo')
    }
  })

  useMountEffect(function askTheSite() {
    const abort = new AbortController()
    const timer = window.setTimeout(
      () => setAnswer((now) => (now === 'waiting' ? 'slow' : now)),
      SLOW_AFTER,
    )
    fetch(site, { mode: 'no-cors', signal: abort.signal })
      .then(() => setAnswer('here'))
      .catch(() => {
        if (!abort.signal.aborted) setAnswer('failed')
      })
    return () => {
      window.clearTimeout(timer)
      abort.abort()
    }
  })

  const drawn = answer === 'here'

  return (
    <div className="live absolute inset-0 z-10 flex flex-col bg-paper-cream">
      <div className="flex flex-wrap items-center gap-x-5 md:gap-x-6 border-b-[2.5px] border-ink pl-4 md:px-6 md:py-1.5">
        <p className="live-address mr-auto text-[15px] md:py-1.5">
          <strong className="font-semibold">Live site: {address}</strong>
          <span className="hidden lg:inline">
            . This is the real thing, so what you press here is real too.
          </span>
        </p>
        <a
          href={site}
          target="_blank"
          rel="noreferrer"
          className="live-link ink-link font-semibold"
        >
          Open<span className="hidden md:inline"> the site</span> ↗
        </a>
        <button
          type="button"
          autoFocus
          onClick={onClose}
          className="live-link ink-link font-semibold"
        >
          Back to the letter
        </button>
      </div>
      <div
        className={`relative min-h-0 flex-1 ${drawn && loaded ? 'bg-white' : ''}`}
      >
        {answer !== 'failed' && (
          <iframe
            src={site}
            title={`${title}, live site`}
            sandbox={savesFiles ? `${SANDBOX} allow-downloads` : SANDBOX}
            referrerPolicy="strict-origin-when-cross-origin"
            onLoad={() => setLoaded(true)}
            className={`absolute inset-0 size-full border-0 ${drawn ? '' : 'invisible'}`}
          />
        )}
        <div role="status">
          {drawn && !loaded && (
            <p className="absolute bottom-3 left-3 border-2 border-ink bg-paper-lamp px-3 py-1 text-[15px]">
              Still loading…
            </p>
          )}
          {!drawn && (
            <div className="live-word">
              <p className="font-display text-2xl">{WORDS[answer]}</p>
              <p className="mt-1">{address}</p>
              {answer !== 'waiting' && (
                <p className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 font-semibold">
                  <button
                    type="button"
                    className="work-button"
                    onClick={onClose}
                  >
                    Show the pictures
                  </button>
                  <a
                    href={site}
                    target="_blank"
                    rel="noreferrer"
                    className="ink-link py-2"
                  >
                    Open the site ↗
                  </a>
                </p>
              )}
            </div>
          )}
        </div>
      </div>
      <button type="button" onClick={onClose} className="live-end">
        Leave the live site
      </button>
    </div>
  )
}
