import { useRef } from 'react'

import { EXPERIENCE } from './portfolio-data'

import { useMountEffect } from '@/hooks/use-mount-effect'

export type StoryMode = 'loading' | 'live' | 'still'

type StoryCanvasProps = {
  mode: StoryMode
  onModeChange: (mode: StoryMode) => void
}

export function StoryCanvas({ mode, onModeChange }: StoryCanvasProps) {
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
        still: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        onReady: () => onModeChange('live'),
        onLost: () => {
          player.dispose()
          onModeChange('still')
        },
      })
      stop = () => player.dispose()
    }
    start().catch(() => {
      if (!stopped) onModeChange('still')
    })
    return () => {
      stopped = true
      stop()
    }
  })

  return (
    <canvas
      ref={ref}
      aria-hidden
      className={`fixed inset-0 h-lvh w-full transition-opacity duration-500 ${mode === 'live' ? 'opacity-100' : 'opacity-0'}`}
    />
  )
}
