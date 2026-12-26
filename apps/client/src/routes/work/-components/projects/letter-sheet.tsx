import { useRef, useState } from 'react'

import { LiveView } from './live-view'
import type { Mail } from './mail-parts'
import { ReplayButton } from './replay-button'
import { Screen } from './screen'
import { post } from './sound/world'

type LetterSheetProps = {
  mail: Mail
  onClose: () => void
}

export function LetterSheet({ mail, onClose }: LetterSheetProps) {
  const [index, setIndex] = useState(0)
  const [live, setLive] = useState(false)
  const runButton = useRef<HTMLButtonElement>(null)
  const frame = mail.frames[index]

  function step(direction: number) {
    setIndex(
      (now) => (now + direction + mail.frames.length) % mail.frames.length,
    )
    post.cue('photo')
  }

  function leaveLive() {
    setLive(false)
    runButton.current?.focus()
  }

  function onKeyDown(event: React.KeyboardEvent) {
    if (live) return
    if (event.key === 'ArrowRight') step(1)
    if (event.key === 'ArrowLeft') step(-1)
  }

  return (
    <article
      data-sheet
      tabIndex={-1}
      onKeyDown={onKeyDown}
      style={{ backgroundColor: mail.paper }}
      className="letter-page relative text-ink"
    >
      <div className="letter-show">
        <Screen mail={mail} frame={frame} />
        <div className="letter-bar border-y-[2.5px] border-ink bg-paper-cream">
          <div className="letter-notes">
            <p className="letter-note" aria-live="polite">
              <Note mail={mail} index={index} />
            </p>
            {mail.frames.map((other, i) => (
              <p
                key={other.label}
                aria-hidden
                data-unprinted
                className="letter-note letter-room"
              >
                <Note mail={mail} index={i} />
              </p>
            ))}
          </div>
          <p className="letter-controls font-semibold">
            <button type="button" className="ink-link" onClick={() => step(-1)}>
              Back
            </button>
            <button type="button" className="ink-link" onClick={() => step(1)}>
              Next
            </button>
            {mail.inside === 'replay' && (
              <ReplayButton
                last={index === mail.frames.length - 1}
                onStep={() => step(1)}
              />
            )}
            {mail.site && !mail.liveNote && (
              <button
                ref={runButton}
                type="button"
                className="work-button"
                onClick={() => setLive(true)}
              >
                Run it live here
              </button>
            )}
          </p>
        </div>
      </div>
      <div className="letter-folds">
        <section>
          <h2 id="letter-title" className="font-display letter-title">
            {mail.title}
          </h2>
          <p className="letter-from font-medium">{mail.from}</p>
          <p className="letter-links font-semibold">
            {mail.links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className="ink-link"
              >
                {mail.links.length > 1 ||
                (mail.inside === 'pictures' && !mail.site)
                  ? link.label
                  : 'Open the site'}{' '}
                ↗
              </a>
            ))}
            <button
              type="button"
              className="ink-link letter-fold-early"
              onClick={onClose}
            >
              Fold it back
            </button>
          </p>
          {mail.liveNote && (
            <p className="letter-aside">
              <button
                ref={runButton}
                type="button"
                className="ink-link font-semibold"
                onClick={() => setLive(true)}
              >
                Run it live here
              </button>{' '}
              {mail.liveNote}
            </p>
          )}
        </section>
        <section>
          <h3 className="font-display">What it is</h3>
          <p>{mail.what}</p>
          <p className="letter-tools">{mail.tools}</p>
        </section>
        <section>
          <h3 className="font-display">What I did</h3>
          <p>{mail.did}</p>
        </section>
        {mail.changed && (
          <section className="letter-result">
            <h3 className="font-display">What changed</h3>
            {mail.figure && (
              <p className="letter-figure font-display">{mail.figure}</p>
            )}
            <p>{mail.changed}</p>
          </section>
        )}
        <p className="letter-fold-last font-semibold">
          <button type="button" className="ink-link" onClick={onClose}>
            Fold it back
          </button>
        </p>
      </div>
      {live && mail.site && (
        <LiveView
          title={mail.title}
          site={mail.site}
          savesFiles={mail.savesFiles}
          onClose={leaveLive}
        />
      )}
    </article>
  )
}

type NoteProps = {
  mail: Mail
  index: number
}

function Note({ mail, index }: NoteProps) {
  const replay = mail.inside === 'replay'
  return (
    <>
      <strong className="font-semibold">
        {replay ? 'Replay, picture' : 'Picture'} {index + 1} of{' '}
        {mail.frames.length}.
      </strong>{' '}
      {mail.frames[index].note}
      {replay && ' Real screenshots, not the live site.'}
    </>
  )
}
