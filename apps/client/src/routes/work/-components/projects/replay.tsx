import { useRef } from 'react'

import type { Product } from './product-data'

type ReplayProps = {
  replay: Product['replay']
  at: number
  onStep: (index: number) => void
}

export function Replay({ replay, at, onStep }: ReplayProps) {
  const nextButton = useRef<HTMLButtonElement>(null)
  const { kind, steps } = replay
  const step = steps[at]
  const next = steps[at + 1]
  const press = kind === 'replay' ? step.press : undefined

  return (
    <>
      <div className="viewer-body viewer-replay">
        <div key={at} className="relative m-auto">
          <img src={step.image} alt={step.text} className="replay-picture" />
          {press && (
            <button
              type="button"
              aria-label={step.text}
              onClick={() => {
                nextButton.current?.focus()
                onStep(at + 1)
              }}
              className="replay-press"
              style={{
                left: `${press[0] * 100}%`,
                top: `${press[1] * 100}%`,
                width: `${press[2] * 100}%`,
                height: `${press[3] * 100}%`,
              }}
            />
          )}
        </div>
        {next && <link rel="prefetch" as="image" href={next.image} />}
      </div>
      <div className="viewer-foot flex flex-wrap items-center justify-between gap-x-8 gap-y-1">
        <p aria-live="polite" className="text-base/snug md:text-lg/snug">
          {step.text}
        </p>
        <p className="flex items-center gap-5">
          <span>
            {kind === 'replay' ? 'Replay made from pictures' : 'Picture'},{' '}
            {at + 1} of {steps.length}
          </span>
          <button
            type="button"
            className="ink-link py-2 font-semibold aria-disabled:opacity-40"
            aria-disabled={at === 0}
            onClick={() => at && onStep(at - 1)}
          >
            Back
          </button>
          <button
            ref={nextButton}
            type="button"
            className="ink-link py-2 font-semibold"
            onClick={() => onStep(next ? at + 1 : 0)}
          >
            {next ? 'Next' : 'Start again'}
          </button>
        </p>
      </div>
    </>
  )
}
