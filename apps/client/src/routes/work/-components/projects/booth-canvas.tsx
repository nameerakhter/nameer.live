import { useRef } from 'react'

import { useMountEffect } from '@/hooks/use-mount-effect'

export type BoothMode = 'loading' | 'live' | 'still'

type BoothCanvasProps = {
  root: React.RefObject<HTMLElement | null>
  mode: BoothMode
  onModeChange: (mode: BoothMode) => void
}

export function BoothCanvas({ root, mode, onModeChange }: BoothCanvasProps) {
  const ref = useRef<HTMLCanvasElement>(null)

  useMountEffect(function runBioscope() {
    const canvas = ref.current
    const booth = root.current
    if (!canvas || !booth) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onModeChange('still')
      return
    }
    let stopped = false
    let stop = () => {}
    const start = async () => {
      const [{ BioscopePlayer }] = await Promise.all([
        import('./scene/player'),
        document.fonts.load('100px "Yatra One"'),
      ])
      if (stopped) return
      const player = new BioscopePlayer({
        root: booth,
        canvas,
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
      className={`booth-canvas ${mode === 'live' ? 'opacity-100' : 'opacity-0'}`}
    />
  )
}
