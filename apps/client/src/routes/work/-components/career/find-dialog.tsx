import { Link } from '@tanstack/react-router'
import { useCallback } from 'react'

import { CHAPTERS, projectAnchor } from '../../../-components/story-data'
import { showBehind } from '../show-behind'

import { type Find, findById, linksOf, postById } from './career-data'
import { Hollow } from './hollow'
import { Machine } from './machines/machine'
import { climb } from './sound/climb'
import { enter } from './sound/height'
import { playMachine } from './sound/machine-sound'
import { period } from './time'

import { useMountEffect } from '@/hooks/use-mount-effect'

type FindDialogProps = {
  find: Find
  onClose: () => void
  onStep: (direction: 1 | -1) => void
}

const BOILS = [0, 1, 2]

export function FindDialog({ find, onClose, onStep }: FindDialogProps) {
  const post = postById(find.post)
  const links = linksOf(find)

  const listen = useCallback(
    (machine: HTMLElement | null) => {
      if (!machine) return
      machine.parentElement?.scrollTo(0, 0)
      enter(find.id)
      const stop = playMachine(find.id, machine)
      return () => {
        stop()
        enter(undefined)
      }
    },
    [find.id],
  )

  useMountEffect(function standBesideTheFind() {
    showBehind(document.getElementById(`climb-${find.id}`))
  })

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key === 'ArrowRight') onStep(1)
    if (event.key === 'ArrowLeft') onStep(-1)
  }

  return (
    <dialog
      ref={show}
      data-find={find.id}
      aria-labelledby="find-title"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onKeyDown={onKeyDown}
      onClick={(event) => {
        if (event.target === event.currentTarget && event.detail < 2) onClose()
      }}
      className="climb-sheet text-ink"
      style={{ '--rock': post?.rock ?? 'var(--color-paper-lamp)' }}
    >
      <div className="climb-sheet-paper">
        <div className="climb-sheet-body">
          <div ref={listen} className="climb-boil">
            <Hollow wall={find.wall} seed={find.id.length + find.title.length}>
              {BOILS.map((boil) => (
                <g key={boil}>
                  <Machine id={find.id} boil={boil} />
                </g>
              ))}
            </Hollow>
          </div>
          <div aria-live="polite">
            <h2
              id="find-title"
              tabIndex={-1}
              className="font-display text-[2rem]/[1.05] text-balance outline-none md:text-5xl/[1.05]"
            >
              {find.title}
            </h2>
            <p className="mt-1.5 max-md:text-pretty text-[15px]/snug font-medium md:text-base">
              {post
                ? `${post.title} at ${post.place}, ${period(post.start, post.end)}`
                : 'Personal project'}
            </p>
            <p className="mt-4 max-md:text-pretty text-lg/snug font-semibold md:text-2xl/snug">
              {find.result}
            </p>
            <p className="mt-2.5 max-md:text-pretty text-base/normal md:text-lg/normal">
              {find.text}
            </p>
            <p className="mt-2.5 max-md:text-pretty text-[15px]/normal md:text-base/normal">
              In the drawing: {lower(find.drawing)}
            </p>
            {find.tags && (
              <p className="mt-3 text-sm">{find.tags.join(' · ')}</p>
            )}
            <p className="climb-sheet-links mt-4 flex flex-wrap gap-x-6 font-semibold max-md:mt-2 md:gap-y-2 md:text-lg">
              {links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="ink-link"
                >
                  {link.label} ↗
                </a>
              ))}
              {find.project && (
                <Link
                  to="/work"
                  search={{ project: find.project }}
                  state={{ fromPage: true }}
                  resetScroll={false}
                  className="ink-link"
                >
                  See this project in the post office
                </Link>
              )}
            </p>
            {find.project && find.project in CHAPTERS && (
              <p className="climb-sheet-links text-[15px] md:mt-2">
                <Link
                  to="/"
                  hash={projectAnchor(find.project)}
                  className="ink-link"
                >
                  Or see its scene in the story
                </Link>
              </p>
            )}
          </div>
        </div>
        <p className="climb-sheet-nav flex justify-between gap-5 font-semibold md:text-lg">
          <span className="flex gap-6">
            <button
              type="button"
              className="ink-link min-h-11"
              onClick={() => onStep(-1)}
            >
              Previous
            </button>
            <button
              type="button"
              className="ink-link min-h-11"
              onClick={() => onStep(1)}
            >
              Next
            </button>
          </span>
          <button type="button" className="ink-link min-h-11" onClick={onClose}>
            Close
          </button>
        </p>
      </div>
    </dialog>
  )
}

function show(dialog: HTMLDialogElement | null) {
  const rock = findById(dialog?.dataset.find)?.post !== 'taxida'
  climb.cue(rock ? 'stone' : 'cloth')
  dialog?.showModal()
  dialog?.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true })
  return () => {
    climb.cue(rock ? 'shut' : 'cloth')
    dialog?.close()
    const find = document.getElementById(`climb-${dialog?.dataset.find}`)
    window.requestAnimationFrame(() => find?.focus())
  }
}

const lower = (text: string) => text[0].toLowerCase() + text.slice(1)
