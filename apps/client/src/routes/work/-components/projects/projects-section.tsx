import { useNavigate, useRouter, useSearch } from '@tanstack/react-router'
import { useRef, useState } from 'react'

import './bioscope.css'
import { BoothCanvas, type BoothMode } from './booth-canvas'
import { BoothGlass } from './booth-glass'
import { Inside } from './inside/inside'
import { Programme } from './programme'
import { ReelPicker } from './reel-picker'
import { SHOWS, type Show, findShow } from './shows'
import { bioscope } from './sound/world'

export type LookInside = (show: Show, live?: boolean) => void

export function ProjectsSection() {
  const root = useRef<HTMLElement>(null)
  const pushed = useRef(false)
  const navigate = useNavigate()
  const { history } = useRouter()
  const search: { show?: string } = useSearch({ strict: false })
  const open = findShow(search.show)
  const [chosen, setChosen] = useState(open ?? SHOWS[0])
  const [mode, setMode] = useState<BoothMode>('loading')
  const [frame, setFrame] = useState(0)
  const [live, setLive] = useState(false)
  const [wasOpen, setWasOpen] = useState(open)
  const reel = open ?? chosen

  if (wasOpen !== open) {
    setWasOpen(open)
    if (!open) {
      setFrame(0)
      setLive(false)
    }
  }

  const visit = (show: string | undefined, replace: boolean) =>
    navigate({
      to: '.',
      search: (now) => ({ ...now, show }),
      replace,
      resetScroll: false,
    })

  const lookInside: LookInside = (show, startLive = false) => {
    setChosen(show)
    setFrame(0)
    setLive(startLive && Boolean(show.live))
    if (mode !== 'live' && !open) bioscope.cue('lens')
    pushed.current ||= !open
    void visit(show.id, Boolean(open))
  }

  function leave() {
    if (mode !== 'live') bioscope.cue('lens', { rate: 1.3 })
    setChosen(reel)
    if (pushed.current) history.back()
    else void visit(undefined, true)
    pushed.current = false
  }

  function choose(show: Show) {
    setChosen(show)
    setFrame(0)
    if (mode !== 'live') bioscope.cue('pull')
  }

  function turnTo(next: number) {
    setFrame(next)
    if (mode !== 'live') bioscope.cue('pull')
  }

  return (
    <section
      ref={root}
      id="projects"
      data-mode={mode}
      data-reel={reel.id}
      data-show={Boolean(open)}
      data-frame={frame}
      data-live={live || undefined}
      aria-labelledby="projects-title"
      className="booth"
    >
      <div ref={bioscope.attach} className="booth-stage">
        <img
          src="/work/shows/bioscope.webp"
          srcSet="/work/shows/bioscope-small.webp 1100w, /work/shows/bioscope.webp 2400w"
          sizes="(max-width: 767px) 1100px, 2400px"
          alt=""
          fetchPriority="high"
          className="booth-still"
        />
        <BoothCanvas root={root} mode={mode} onModeChange={setMode} />
        <BoothGlass show={reel} onChoose={choose} onLook={lookInside} />
        <ReelPicker show={reel} onChoose={choose} onLook={lookInside} />
      </div>
      <Programme onLook={lookInside} />
      {open && (
        <Inside
          show={open}
          frame={frame}
          live={live}
          onFrame={turnTo}
          onLive={setLive}
          onLook={lookInside}
          onLeave={leave}
        />
      )}
    </section>
  )
}
