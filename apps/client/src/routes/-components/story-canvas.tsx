import { useRef } from 'react'

import { EXPERIENCE } from './portfolio-data'
import type { ShotName } from './story/player'

import { useMountEffect } from '@/hooks/use-mount-effect'

type StoryCanvasProps = {
  onDrawn: (shot: ShotName) => void
  onLost: () => void
}

export function StoryCanvas({ onDrawn, onLost }: StoryCanvasProps) {
  const ref = useRef<HTMLCanvasElement>(null)

  useMountEffect(function playStory() {
    const canvas = ref.current
    if (!canvas) return
    let stopped = false
    let stop = () => {}
    const start = async () => {
      const [{ StoryPlayer }] = await Promise.all([
        import('./story/player'),
        document.fonts.load('100px "Yatra One"'),
      ])
      if (stopped) return
      const player = new StoryPlayer({
        canvas,
        sections: [...document.querySelectorAll<HTMLElement>('[data-shot]')],
        years: EXPERIENCE.map((item) => item.year),
        still: false,
        onDrawn,
        onLost,
      })
      stop = () => player.dispose()
    }
    start().catch(() => {
      if (!stopped) onLost()
    })
    return () => {
      stopped = true
      stop()
    }
  })

  return <canvas ref={ref} aria-hidden className="fixed inset-0 h-lvh w-full" />
}
