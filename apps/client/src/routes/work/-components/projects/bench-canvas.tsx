import { useImperativeHandle, useRef } from 'react'

import type { BenchPlayer } from './bench/player'
import { BENCH_PAPER, PRODUCTS } from './product-data'

import { useMountEffect } from '@/hooks/use-mount-effect'

export type BenchMode = 'loading' | 'live' | 'still'

export type BenchControls = {
  goTo: (id: string, layer: number) => void
}

type BenchCanvasProps = {
  root: React.RefObject<HTMLElement | null>
  controls: React.RefObject<BenchControls | null>
  paused: boolean
  mode: BenchMode
  onModeChange: (mode: BenchMode) => void
  onOpen: (id: string) => void
}

export function BenchCanvas({
  root,
  controls,
  paused,
  mode,
  onModeChange,
  onOpen,
}: BenchCanvasProps) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const player = useRef<BenchPlayer>(null)
  const open = useRef(onOpen)

  useImperativeHandle(controls, () => ({
    goTo: (id, layer) => player.current?.goTo(id, layer),
  }))

  useMountEffect(function playBench() {
    let stopped = false
    const start = async () => {
      const [{ BenchPlayer }] = await Promise.all([
        import('./bench/player'),
        document.fonts.load('100px "Yatra One"'),
      ])
      if (stopped || !canvas.current || !root.current) return
      player.current = new BenchPlayer({
        root: root.current,
        canvas: canvas.current,
        products: PRODUCTS,
        paper: BENCH_PAPER,
        onReady: () => onModeChange('live'),
        onLost: () => onModeChange('still'),
        onOpen: (id) => open.current(id),
      })
    }
    start().catch(() => {
      if (!stopped) onModeChange('still')
    })
    return () => {
      stopped = true
      player.current?.dispose()
      player.current = null
    }
  })

  return (
    <div
      ref={() => player.current?.pause(paused)}
      aria-hidden
      className="absolute inset-0"
    >
      <canvas
        ref={canvas}
        className={`sticky top-0 block h-lvh w-full touch-pan-y transition-opacity duration-500 ${mode === 'live' ? 'opacity-100' : 'opacity-0'}`}
      />
    </div>
  )
}
