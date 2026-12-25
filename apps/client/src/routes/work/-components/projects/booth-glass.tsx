import { useRef } from 'react'

import type { LookInside } from './projects-section'
import { type Show, nextShow } from './shows'

type BoothGlassProps = {
  show: Show
  onChoose: (show: Show) => void
  onLook: LookInside
}

export function BoothGlass({ show, onChoose, onLook }: BoothGlassProps) {
  return (
    <div className="booth-space">
      <div data-anchor className="booth-anchor">
        <span aria-hidden className="booth-peek">
          <img key={show.id} src={show.print.src} alt="" />
        </span>
        <span
          aria-hidden
          className="booth-plaque font-display"
          style={{ backgroundColor: show.paper }}
        >
          {show.title}
        </span>
        <button
          type="button"
          className="booth-eye"
          aria-label={`Look inside: ${show.title}`}
          onClick={() => onLook(show)}
        />
        <Crank onTurn={(way) => onChoose(nextShow(show, way))} />
      </div>
    </div>
  )
}

type CrankProps = {
  onTurn: (way: 1 | -1) => void
}

const FULL_TURN = Math.PI * 1.7

function Crank({ onTurn }: CrankProps) {
  const drag = useRef({ angle: 0, turned: 0, moved: 0, total: 0, held: false })

  function angleOf(event: React.PointerEvent) {
    const box = event.currentTarget.getBoundingClientRect()
    return Math.atan2(
      event.clientY - box.top - box.height / 2,
      event.clientX - box.left - box.width / 2,
    )
  }

  function grab(event: React.PointerEvent) {
    event.currentTarget.setPointerCapture(event.pointerId)
    Object.assign(drag.current, {
      angle: angleOf(event),
      turned: 0,
      moved: 0,
      held: true,
    })
  }

  function turn(event: React.PointerEvent<HTMLElement>) {
    const state = drag.current
    if (!state.held) return
    const angle = angleOf(event)
    const step = Math.atan2(
      Math.sin(angle - state.angle),
      Math.cos(angle - state.angle),
    )
    state.angle = angle
    state.turned += step
    state.moved += Math.abs(step)
    state.total -= step
    const booth = event.currentTarget.closest<HTMLElement>('.booth')
    if (booth) booth.dataset.turn = String(state.total)
    if (Math.abs(state.turned) < FULL_TURN) return
    onTurn(state.turned > 0 ? 1 : -1)
    state.turned = 0
  }

  return (
    <button
      type="button"
      className="booth-crank"
      aria-label="Turn the crank to the next reel"
      onPointerDown={grab}
      onPointerMove={turn}
      onPointerUp={() => (drag.current.held = false)}
      onPointerCancel={() => (drag.current.held = false)}
      onClick={() => {
        if (drag.current.moved < 0.25) onTurn(1)
        drag.current.moved = 0
      }}
    />
  )
}
