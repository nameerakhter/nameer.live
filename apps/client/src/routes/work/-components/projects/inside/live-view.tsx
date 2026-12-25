import { useRef, useState } from 'react'

import type { Frame, Live } from '../reels'
import { bioscope } from '../sound/world'

import { Picture } from './picture'

import { useMountEffect } from '@/hooks/use-mount-effect'

type LiveViewProps = {
  live: Live
  poster: Frame
  title: string
  wide: boolean
  onWide: () => void
  onStop: () => void
}

type State = 'loading' | 'slow' | 'open' | 'failed'

const PATIENCE = 12_000
const SANDBOX =
  'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox'
const WORDS: Record<State, string> = {
  loading: 'Loading the live site',
  slow: 'Still loading. This site is slow',
  open: 'Live site, running now',
  failed: 'The live site did not answer',
}

export function LiveView(props: LiveViewProps) {
  const { live, poster, title, wide, onWide, onStop } = props
  const [state, setState] = useState<State>('loading')

  const frame = useRef<HTMLIFrameElement>(null)
  useMountEffect(() => keepFocus(frame))

  useMountEffect(function giveTheSiteTheStage() {
    bioscope.cue('open')
    bioscope.hush(1)
    return () => {
      bioscope.hush(0)
      bioscope.cue('shut')
    }
  })

  useMountEffect(function watchSite() {
    const timer = window.setTimeout(
      () => setState((now) => (now === 'loading' ? 'slow' : now)),
      PATIENCE,
    )
    const abort = new AbortController()
    fetch(live.url, { mode: 'no-cors', signal: abort.signal }).catch(() => {
      if (!abort.signal.aborted) setState('failed')
    })
    return () => {
      window.clearTimeout(timer)
      abort.abort()
    }
  })

  return (
    <div className="inside-view">
      <p role="status" className="inside-label">
        {WORDS[state]}: {live.host}
      </p>
      <div data-pane className="inside-pane">
        <div aria-hidden className="live-poster">
          <Picture frame={{ ...poster, ring: undefined }} />
        </div>
        <div className="live-wait">
          <div className="live-words">
            <p className="font-display text-2xl md:text-3xl">
              {state === 'failed' ? 'No answer' : 'Loading'}
            </p>
            <p className="mt-2 max-w-[34ch]">
              {state === 'failed'
                ? `${live.host} cannot be reached right now. The pictures still show what it looks like.`
                : (live.note ?? `This opens ${live.host} right here.`)}
            </p>
          </div>
        </div>
        {state !== 'failed' && (
          <iframe
            ref={frame}
            src={live.url}
            title={`${title}, live site`}
            sandbox={live.saves ? `${SANDBOX} allow-downloads` : SANDBOX}
            referrerPolicy="strict-origin-when-cross-origin"
            onLoad={() => setState((now) => (now === 'failed' ? now : 'open'))}
            className="live-frame"
          />
        )}
      </div>
      <div className="inside-bar flex-wrap gap-y-1! font-semibold">
        <button
          type="button"
          onClick={onStop}
          className="ink-button bg-paper-lamp"
        >
          Back to the pictures
        </button>
        <a
          href={live.url}
          target="_blank"
          rel="noreferrer"
          className="ink-link py-2"
        >
          Open the site ↗
        </a>
        <button
          type="button"
          aria-pressed={wide}
          onClick={onWide}
          className="ink-link py-2"
        >
          {wide ? 'Smaller' : 'Larger'}
        </button>
        {live.note && (
          <p className="basis-full text-sm/snug font-normal xl:flex-1 xl:basis-0 xl:text-[15px]/snug">
            {live.note}
          </p>
        )}
      </div>
    </div>
  )
}

function keepFocus(frame: React.RefObject<HTMLIFrameElement | null>) {
  const listen = new AbortController()
  const { signal } = listen
  const mouse = window.matchMedia('(hover: hover)')
  let tabbed = false

  window.addEventListener(
    'keydown',
    ({ key }) => {
      tabbed = key === 'Tab'
    },
    { signal },
  )
  window.addEventListener('pointerdown', () => (tabbed = false), { signal })
  window.addEventListener(
    'blur',
    () => {
      const site = frame.current
      const invited = tabbed || !mouse.matches || site?.matches(':hover')
      if (document.activeElement === site && !invited)
        site?.closest('dialog')?.focus()
    },
    { signal },
  )
  return () => listen.abort()
}
