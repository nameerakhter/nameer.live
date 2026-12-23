import { useRef, useState } from 'react'

import { useMountEffect } from '@/hooks/use-mount-effect'

export function useSilk() {
  const rootRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isFlat, setIsFlat] = useState(false)

  useMountEffect(function hangSilk() {
    const root = rootRef.current
    const canvas = canvasRef.current
    if (!root || !canvas) return

    const controller = new AbortController()
    const { signal } = controller
    const goFlat = () => {
      controller.abort()
      setIsFlat(true)
    }

    canvas.addEventListener('webglcontextlost', goFlat, { signal })
    import('./silk/run-silk')
      .then(({ runSilk }) => runSilk(root, canvas, signal))
      .catch(() => {
        if (!signal.aborted) goFlat()
      })

    return () => controller.abort()
  })

  return { rootRef, canvasRef, isFlat }
}
