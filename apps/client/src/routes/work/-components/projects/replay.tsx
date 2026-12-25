import { useState } from 'react'

import { cue } from '../../../-components/sound/cues'

import type { Product } from './product-data'

type ReplayProps = {
  product: Product
}

export function Replay({ product }: ReplayProps) {
  const [at, setAt] = useState(0)
  const { kind, steps } = product.replay
  const step = steps[at]
  const next = steps[at + 1]
  const press = kind === 'replay' ? step.press : undefined

  function go(index: number) {
    setAt((index + steps.length) % steps.length)
    cue('page')
  }

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key === 'ArrowRight' && next) go(at + 1)
    if (event.key === 'ArrowLeft' && at) go(at - 1)
  }

  return (
    <div className="contents" onKeyDown={onKeyDown}>
      <div key={at} className="viewer-body viewer-replay">
        <div className="relative m-auto">
          <img src={step.image} alt={step.text} className="replay-picture" />
          {press && (
            <button
              type="button"
              aria-label={step.text}
              onClick={() => go(at + 1)}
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
            className="ink-link py-2 font-semibold disabled:opacity-40"
            disabled={at === 0}
            onClick={() => go(at - 1)}
          >
            Back
          </button>
          <button
            type="button"
            className="ink-link py-2 font-semibold"
            onClick={() => go(at + 1)}
          >
            {next ? 'Next' : 'Start again'}
          </button>
        </p>
      </div>
    </div>
  )
}
