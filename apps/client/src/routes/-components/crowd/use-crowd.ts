import { useRef, useState } from 'react'

import { createCrowd, isPhone, type Crowd } from './engine'
import { grain } from './grain'

import { useMountEffect } from '@/hooks/use-mount-effect'

type CrowdStatus = 'loading' | 'on' | 'off'

export const useCrowd = () => {
  const rootRef = useRef<HTMLDivElement>(null)
  const pageRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const dogRef = useRef<HTMLAnchorElement>(null)
  const crowdRef = useRef<Crowd | null>(null)
  const [status, setStatus] = useState<CrowdStatus>('loading')

  useMountEffect(function startCrowd() {
    let stopped = false
    const switchSize = () => {
      if (crowdRef.current && crowdRef.current.narrow !== isPhone()) begin()
    }

    const begin = () => {
      crowdRef.current?.destroy()
      crowdRef.current = null
      const root = rootRef.current
      const page = pageRef.current
      const canvas = canvasRef.current
      const dogLink = dogRef.current
      if (stopped || !root || !page || !canvas || !dogLink) return
      const giveUp = () => {
        crowdRef.current?.destroy()
        crowdRef.current = null
        setStatus('off')
      }
      try {
        crowdRef.current = createCrowd({
          root,
          page,
          canvas,
          dogLink,
          onLost: giveUp,
        })
        setStatus(crowdRef.current ? 'on' : 'off')
      } catch {
        giveUp()
      }
    }

    rootRef.current?.style.setProperty('--grain', `url(${grain()})`)
    void document.fonts
      .load('800 100px "Anek Latin Variable"')
      .then(begin, begin)
    addEventListener('resize', switchSize)

    return function stopCrowd() {
      stopped = true
      removeEventListener('resize', switchSize)
      crowdRef.current?.destroy()
      crowdRef.current = null
    }
  })

  return { rootRef, pageRef, canvasRef, dogRef, crowdRef, status }
}
