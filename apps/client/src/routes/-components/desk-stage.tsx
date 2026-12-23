import { useRouter } from '@tanstack/react-router'
import { useImperativeHandle, useRef, useState } from 'react'


import { CASE_STUDIES, CONTACT } from './portfolio-data'
import type { DeskScene } from './scene/desk-scene'
import { parseSpot, type Spot } from './sheets'

import { useMountEffect } from '@/hooks/use-mount-effect'
import { cn } from '@/lib/utils'

const TRAY = [{ id: 'counter', label: 'By hand' }, ...CASE_STUDIES.map(({ id, tabLabel }) => ({ id, label: tabLabel }))]

export type StageHandle = Pick<DeskScene, 'fresh' | 'save' | 'stampAnywhere'>

type ComponentProps = {
  ref: React.Ref<StageHandle>
  portrait: boolean
  count: number
  showLabels: boolean
  onReady: () => void
  onGo: (spot: Spot) => void
  onTurn: () => void
  onCount: (count: number) => void
  onCroreCount: (count: number) => void
  onCroreDone: () => void
  onFail: () => void
}

export function DeskStage({ ref, portrait, count, showLabels, onReady, onGo, onTurn, onCount, onCroreCount, onCroreDone, onFail }: ComponentProps) {
  const router = useRouter()
  const container = useRef<HTMLDivElement>(null)
  const labels = useRef<HTMLDivElement>(null)
  const scene = useRef<DeskScene>(null)
  const [shown, setShown] = useState(false)

  useImperativeHandle(ref, () => ({
    fresh: () => scene.current?.fresh(),
    save: () => scene.current?.save(),
    stampAnywhere: () => scene.current?.stampAnywhere(),
  }))

  useMountEffect(function mountScene() {
    let unmounted = false
    async function load() {
      const { createDeskScene } = await import('./scene/desk-scene')
      if (unmounted || !container.current || !labels.current) return
      const created = await createDeskScene({
        container: container.current,
        labels: labels.current,
        portrait,
        count,
        onGo,
        onTurn,
        onCount,
        onCroreCount,
        onCroreDone,
        onWrite: () => window.location.assign(`mailto:${CONTACT.email}`),
        onLost: onFail,
      })
      if (unmounted) {
        created.dispose()
        return
      }
      scene.current = created
      created.goTo(parseSpot(router.state.location.search))
      setShown(true)
      onReady()
    }
    load().catch(onFail)
    const unsubscribe = router.subscribe('onResolved', ({ toLocation }) => scene.current?.goTo(parseSpot(toLocation.search)))
    return () => {
      unmounted = true
      unsubscribe()
      scene.current?.dispose()
      scene.current = null
    }
  })

  return (
    <div className="absolute inset-0">
      <div
        aria-hidden
        className={cn('desk-placeholder absolute inset-0 bg-sheet transition-opacity duration-500', shown && 'opacity-0')}
      />
      <div ref={container} aria-hidden className={cn('absolute inset-0 opacity-0 transition-opacity duration-500', shown && 'opacity-100')} />
      <div ref={labels} className={cn('transition-opacity duration-300', !showLabels && 'invisible opacity-0')}>
        {TRAY.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            className="absolute top-0 left-0 cursor-pointer text-center text-xs/none font-semibold transition-colors duration-150 hover:text-turmeric data-hover:text-turmeric lg:text-base/tight"
            onClick={() => (id === 'counter' ? onGo({}) : onGo({ open: id }))}
            onPointerEnter={() => scene.current?.nudge(id)}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  )
}
