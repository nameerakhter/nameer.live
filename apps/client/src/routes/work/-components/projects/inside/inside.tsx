import { useState } from 'react'

import type { LookInside } from '../projects-section'
import { type Show, nextShow } from '../shows'
import { bioscope } from '../sound/world'

import { LiveView } from './live-view'
import { PictureView } from './picture-view'
import { ShowStory } from './show-story'

type InsideProps = {
  show: Show
  frame: number
  live: boolean
  onFrame: (frame: number) => void
  onLive: (live: boolean) => void
  onLook: LookInside
  onLeave: () => void
}

export function Inside(props: InsideProps) {
  const { show, frame, live, onFrame, onLive, onLook, onLeave } = props
  const [wide, setWide] = useState(false)
  const count = show.frames.length
  const step = (way: number) => onFrame((frame + way + count) % count)

  function onKeyDown(event: React.KeyboardEvent) {
    if (live) return
    if (event.key === 'ArrowRight') step(1)
    if (event.key === 'ArrowLeft') step(-1)
  }

  return (
    <dialog
      ref={openDialog}
      aria-labelledby="inside-title"
      tabIndex={-1}
      className="inside"
      data-live={live || undefined}
      data-wide={wide || undefined}
      style={{ '--paper': show.paper }}
      onKeyDown={onKeyDown}
      onCancel={(event) => {
        event.preventDefault()
        onLeave()
      }}
    >
      {live && show.live ? (
        <LiveView
          key={show.id}
          live={show.live}
          poster={show.frames[0]}
          title={show.title}
          wide={wide}
          onWide={() => setWide(!wide)}
          onStop={() => {
            setWide(false)
            onLive(false)
          }}
        />
      ) : (
        <PictureView
          show={show}
          frame={frame}
          onStep={step}
          onLive={() => onLive(true)}
        />
      )}
      <ShowStory
        show={show}
        live={live}
        onLive={() => onLive(true)}
        onNext={() => onLook(nextShow(show))}
      />
      <button
        type="button"
        onClick={onLeave}
        className="inside-close ink-button bg-paper-cream"
      >
        Close
      </button>
    </dialog>
  )
}

function openDialog(dialog: HTMLDialogElement | null) {
  if (!dialog) return
  if (!dialog.open) dialog.showModal()
  dialog.focus()
  bioscope.blend({ box: 1 })
  return () => {
    dialog.close()
    bioscope.blend({ fair: 1 })
  }
}
