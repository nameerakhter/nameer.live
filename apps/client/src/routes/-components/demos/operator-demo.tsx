import { useRef, useState } from 'react'

import { cue } from '../sound/cues'

import { PHONE_HEIGHT, STAGE } from './demo-stage'
import { usePhone } from './use-phone'

const CONCEPTS = [
  {
    id: 'gate',
    name: 'The gate',
    idea: 'Trips wait as taxis at a gate. Give the first one a driver, and it drives away.',
  },
  {
    id: 'road',
    name: 'The day is a road',
    idea: 'The whole day is one winding road. A car with no driver has no colour.',
  },
  {
    id: 'talk',
    name: 'The app that talks',
    idea: 'An assistant says one thing in very large words. You tap an answer.',
  },
  {
    id: 'keys',
    name: 'The key board',
    idea: 'The key wall from a taxi office. A key-shaped hole is a trip with no driver.',
  },
  {
    id: 'poster',
    name: 'Every trip is a poster',
    idea: 'Each trip paints its own street poster. A problem tears it.',
  },
] as const

const HAND = [
  { x: 14, y: 26, turn: -5 },
  { x: 119, y: 8, turn: -2.5 },
  { x: 227, y: 0, turn: 0 },
  { x: 335, y: 8, turn: 2.5 },
  { x: 440, y: 26, turn: 5 },
] as const
const CARD_WIDTH = 106

export function OperatorDemo() {
  const phone = usePhone()
  const height = phone ? PHONE_HEIGHT : STAGE.height
  const drop = (height - 255) / 2
  const dialog = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState<number>()
  const concept = open === undefined ? undefined : CONCEPTS[open]

  function show(index: number) {
    cue('bell')
    setOpen(index)
    dialog.current?.showModal()
  }

  function step(direction: number) {
    cue('page')
    setOpen(((open ?? 0) + direction + CONCEPTS.length) % CONCEPTS.length)
  }

  function closeOnEscape(event: React.SyntheticEvent<HTMLIFrameElement>) {
    event.currentTarget.contentDocument?.addEventListener(
      'keydown',
      (press) => {
        if (press.key === 'Escape') dialog.current?.close()
      },
    )
  }

  return (
    <div className="demo my-2.5 flex min-h-0 flex-1 flex-col md:my-5">
      <div className="demo-frame @container-size min-h-0 flex-1">
        <ul className="demo-stage relative">
          {CONCEPTS.map((item, index) => (
            <li
              key={item.id}
              style={{
                left: `${(HAND[index].x / STAGE.width) * 100}%`,
                top: `${((HAND[index].y + drop) / height) * 100}%`,
                width: `${(CARD_WIDTH / STAGE.width) * 100}%`,
                rotate: `${HAND[index].turn}deg`,
              }}
              className="absolute"
            >
              <button
                type="button"
                onClick={() => show(index)}
                aria-label={`Try the prototype: ${item.name}`}
                className="demo-phone block w-full overflow-hidden bg-ink"
              >
                <img
                  src={`/lab/${item.id}/screen.webp`}
                  alt=""
                  width={360}
                  height={779}
                  loading="lazy"
                  className="w-full"
                />
              </button>
            </li>
          ))}
        </ul>
      </div>
      <p className="demo-hint mt-1.5 text-[13px]/tight md:mt-2 md:text-sm">
        {phone
          ? 'Five design studies, made-up data. Try one.'
          : 'Five ideas I drew for an operator app. Press one to use it.'}
      </p>
      <dialog
        ref={dialog}
        aria-labelledby="concept-name"
        onClose={() => setOpen(undefined)}
        onClick={(event) =>
          event.target === event.currentTarget && event.currentTarget.close()
        }
        className="lab-dialog m-auto max-h-none max-w-none overflow-visible border-[3px] border-ink bg-paper-mint text-ink backdrop:bg-ink/85"
      >
        {concept && (
          <div className="lab-panel flex flex-col items-center gap-3 p-3 md:flex-row md:gap-10 md:p-7">
            <div
              data-hush
              className="lab-phone overflow-hidden border-[3px] border-ink bg-ink"
            >
              <iframe
                key={concept.id}
                src={`/lab/${concept.id}/index.html?bare`}
                title={`${concept.name}, working prototype`}
                ref={silenceOnRemoval}
                onLoad={closeOnEscape}
                className="h-211 w-97.5 origin-top-left"
              />
            </div>
            <div className="lab-words w-full max-w-88 md:w-88">
              <h3
                id="concept-name"
                className="font-display text-2xl/tight md:text-5xl/tight"
              >
                {concept.name}
              </h3>
              <p className="lab-idea mt-1 leading-snug md:mt-4 md:text-xl/normal">
                {concept.idea}
              </p>
              <p className="lab-note-short hidden text-xs font-medium">
                All data is made up
              </p>
              <p className="lab-note-long mt-2 md:mt-4">
                This is a design study, not the app Taxida ships. The names,
                trips and prices are made up.
              </p>
              <p className="lab-buttons mt-2 flex gap-5 font-semibold md:mt-8 md:text-lg">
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
          </div>
        )}
      </dialog>
    </div>
  )
}

function silenceOnRemoval(frame: HTMLIFrameElement) {
  return () => {
    // A frame that failed to load has no readable document.
    const view = frame.contentDocument?.defaultView
    if (view && 'speechSynthesis' in view) view.speechSynthesis.cancel()
  }
}
