import { cue } from '../../../-components/sound/cues'

import type { Find } from './career-data'
import { Hollow } from './hollow'
import { Machine } from './machines/machine'

export type OpenFind = (id: Find['id']) => void

type FindButtonProps = {
  find: Find
  onOpen: OpenFind
  row?: boolean
}

export function FindButton({ find, onOpen, row = false }: FindButtonProps) {
  function open() {
    cue('door')
    onOpen(find.id)
  }

  return (
    <button
      type="button"
      id={`climb-${find.id}`}
      onClick={open}
      className={`climb-find text-left ${row ? 'climb-find-row' : ''}`}
    >
      <Hollow wall={find.wall} seed={find.id.length + find.title.length}>
        <Machine id={find.id} />
      </Hollow>
      <span>
        <span className="font-display climb-find-title block text-[1.35rem]/tight md:text-2xl/tight">
          {find.title}
        </span>
        <span className="mt-0.5 block text-[15px]/snug md:text-base/snug">
          {find.result}
        </span>
      </span>
    </button>
  )
}

export function SurfaceFind({ find, onOpen }: FindButtonProps) {
  function open() {
    cue(find.id === 'alerts' ? 'bell' : 'knock')
    onOpen(find.id)
  }

  return (
    <button
      type="button"
      id={`climb-${find.id}`}
      onClick={open}
      className="climb-find climb-surface text-left"
    >
      <span>
        <span className="font-display climb-find-title block text-[1.35rem]/tight md:text-2xl/tight">
          {find.title}
        </span>
        <span className="mt-0.5 block text-[15px]/snug md:text-base/snug">
          {find.result}
        </span>
      </span>
      <svg
        viewBox="0 0 400 216"
        aria-hidden
        className="climb-machine climb-machine-open w-full"
      >
        <Machine id={find.id} />
      </svg>
    </button>
  )
}
