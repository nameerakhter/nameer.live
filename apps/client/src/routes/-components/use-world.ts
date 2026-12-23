import { useRef, useState } from 'react'

import { useMountEffect } from '@/hooks/use-mount-effect'

export type WorldStatus = 'loading' | 'ready' | 'failed'

const PEOPLE = 10_000_000
const HOURS = 50_000
const format = new Intl.NumberFormat('en-IN')

export function useWorld() {
  const pageRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [status, setStatus] = useState<WorldStatus>('loading')

  useMountEffect(function openWorld() {
    const page = pageRef.current
    const canvas = canvasRef.current
    if (!page || !canvas) return
    const fail = () => setStatus('failed')
    let closed = false
    let close = () => {}

    const start = async () => {
      const [{ createStage }, { loadAssets }] = await Promise.all([
        import('./world/stage'),
        import('./world/textures'),
      ])
      const assets = await loadAssets((loaded) =>
        page.style.setProperty('--loaded', String(loaded)),
      )
      if (closed) return
      const showPeople = createReadout(page, 'people', PEOPLE)
      const showHours = createReadout(page, 'hours', HOURS)
      close = createStage({
        canvas,
        chapters: Array.from(
          page.querySelectorAll<HTMLElement>('[data-chapter]'),
        ),
        assets,
        calm: matchMedia('(prefers-reduced-motion: reduce)').matches,
        onFrame: ({ people, hours }) => {
          showPeople(people)
          showHours(hours * HOURS)
        },
      })
      setStatus('ready')
    }

    canvas.addEventListener('webglcontextlost', fail)
    start().catch(fail)
    return () => {
      closed = true
      canvas.removeEventListener('webglcontextlost', fail)
      close()
    }
  })

  return { pageRef, canvasRef, status }
}

function createReadout(page: HTMLElement, name: string, total: number) {
  const element = page.querySelector(`[data-readout="${name}"]`)
  let shown = -1
  return (value: number) => {
    const next = Math.round(value)
    if (!element || next === shown) return
    shown = next
    element.textContent = format.format(next) + (next >= total ? '+' : '')
  }
}
