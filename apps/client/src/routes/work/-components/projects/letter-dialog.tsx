import { useEffect, useRef } from 'react'

import { showBehind } from '../show-behind'

import { LetterSheet } from './letter-sheet'
import type { Mail } from './mail-parts'
import { type Flight, startFlight } from './paper/flight'
import { post } from './sound/world'

import { useMountEffect } from '@/hooks/use-mount-effect'

type LetterDialogProps = {
  mail: Mail
  open: boolean
  fromTable: boolean
  covered: boolean
  onClose: () => void
  onLifted: () => void
  onGone: () => void
}

export function LetterDialog({
  mail,
  open,
  fromTable,
  covered,
  onClose,
  onLifted,
  onGone,
}: LetterDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const flight = useRef<Flight>(null)
  const leaving = useRef(false)
  const pressedAround = useRef(false)

  function leave() {
    if (leaving.current) return
    leaving.current = true
    onClose()
  }

  useMountEffect(function unfold() {
    const element = dialog.current
    if (!element) return
    showBehind(document.querySelector(`[data-mail="${mail.id}"]`))
    element.showModal()
    post.blend({ letter: 1 })
    element
      .querySelector<HTMLElement>('[data-sheet]')
      ?.focus({ preventScroll: true })
    element.querySelector('[data-scroll]')?.scrollTo(0, 0)
    const current = startFlight(element, mail, onLifted)
    flight.current = current
    if (fromTable) void current.open()
    else current.show()
    return () => {
      current.dispose()
      post.blend({ office: 1 })
      element.close()
      document
        .querySelector<HTMLElement>(`[data-mail="${mail.id}"] a`)
        ?.focus({ preventScroll: true })
    }
  })

  useEffect(
    function foldWhenClosed() {
      leaving.current = !open
      if (open) return
      if (covered) onGone()
      else void flight.current?.close().then(onGone)
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [open],
  )

  return (
    <dialog
      ref={dialog}
      aria-labelledby="letter-title"
      data-stage="wait"
      onCancel={(event) => {
        event.preventDefault()
        leave()
      }}
      onPointerDown={() => {
        pressedAround.current = dialog.current?.dataset.stage === 'open'
        flight.current?.skip()
      }}
      onClick={(event) => {
        if (
          pressedAround.current &&
          event.target instanceof Element &&
          event.target.matches('[data-around]')
        )
          leave()
      }}
      className="letter-dialog"
    >
      <div data-scrim className="letter-scrim" />
      <div data-around data-paper aria-hidden className="letter-paper" />
      <div data-around data-scroll className="letter-scroll">
        <div data-page className="letter-holder">
          <LetterSheet mail={mail} onClose={leave} />
        </div>
      </div>
      <button
        type="button"
        aria-label="Close"
        className="letter-close"
        onClick={leave}
      >
        <svg viewBox="0 0 32 32" aria-hidden className="size-7">
          <path
            d="M7 7.5Q16 15 25.4 25M24.6 6.8Q17 15 6.8 25.4"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.4"
            strokeLinecap="round"
          />
        </svg>
      </button>
    </dialog>
  )
}
