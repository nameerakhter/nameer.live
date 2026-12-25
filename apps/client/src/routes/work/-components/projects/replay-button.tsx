import { useEffect, useState } from 'react'

type ReplayButtonProps = {
  last: boolean
  onStep: () => void
}

const STEP_SECONDS = 4.5

export function ReplayButton({ last, onStep }: ReplayButtonProps) {
  const [playing, setPlaying] = useState(false)

  useEffect(function advanceWhilePlaying() {
    if (!playing) return
    const timer = window.setTimeout(() => {
      if (last) setPlaying(false)
      else onStep()
    }, STEP_SECONDS * 1000)
    return () => window.clearTimeout(timer)
  })

  function toggle() {
    if (!playing && last) onStep()
    setPlaying(!playing)
  }

  return (
    <button type="button" className="work-button" onClick={toggle}>
      {playing ? 'Pause the replay' : 'Play the replay'}
    </button>
  )
}
