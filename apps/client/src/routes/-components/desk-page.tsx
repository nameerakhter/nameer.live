import { useNavigate } from '@tanstack/react-router'
import { useRef, useState, useSyncExternalStore } from 'react'


import { DeskHeader } from './desk-header'
import { DeskStage, type StageHandle } from './desk-stage'
import { PlainPage } from './plain-page'
import { SheetReader } from './sheet-reader'
import { findStudy, spotAfter, spotBefore, type Spot } from './sheets'
import { ContactActions, CroreNote, ExperienceActions, formatCount, HomeActions, ProjectActions, Tally } from './spot-actions'
import { WorkDialog } from './work-dialog'

import { useMountEffect } from '@/hooks/use-mount-effect'

const PORTRAIT = window.matchMedia('(max-aspect-ratio: 17/20)')
const BOTTOM = 'absolute inset-x-edge bottom-[calc(var(--spacing-edge)+env(safe-area-inset-bottom))]'

type ComponentProps = {
  spot: Spot
}

export function DeskPage({ spot }: ComponentProps) {
  const navigate = useNavigate()
  const portrait = useSyncExternalStore(watchPortrait, () => PORTRAIT.matches)
  const [flat, setFlat] = useState(() => !hasWebgl())
  const [ready, setReady] = useState(false)
  const [croreDone, setCroreDone] = useState(false)
  const [count, setCount] = useState(0)
  const stage = useRef<StageHandle>(null)
  const croreCount = useRef<HTMLParagraphElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const current = useRef(spot)
  current.current = spot

  const go = (next: Spot) => {
    setCroreDone(false)
    dialog.current?.close()
    void navigate({ to: '/', search: next })
  }

  useMountEffect(function listenForKeys() {
    function handleKey(event: KeyboardEvent) {
      if (dialog.current?.open || event.metaKey || event.ctrlKey || event.altKey) return
      const { open } = current.current
      if (event.key === 'Escape' && open) go({})
      if (event.key === 'ArrowRight' && findStudy(open)) go(spotAfter(current.current))
      if (event.key === 'ArrowLeft' && findStudy(open)) go(spotBefore(current.current))
      if (event.code !== 'Space' || isControl(event.target)) return
      event.preventDefault()
      stage.current?.stampAnywhere()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  })

  if (flat) return <PlainPage />

  const study = findStudy(spot.open)
  return (
    <div className="fixed inset-0 overflow-hidden bg-floor font-sans text-base font-medium text-paper antialiased sm:text-lg">
      <h1 className="sr-only">Nameer Akhter, software engineer</h1>
      <DeskStage
        key={String(portrait)}
        ref={stage}
        portrait={portrait}
        count={count}
        showLabels={ready && spot.open !== 'crore'}
        onReady={() => setReady(true)}
        onGo={go}
        onTurn={() => go(spotAfter(current.current))}
        onCount={setCount}
        onCroreCount={(value) => croreCount.current?.replaceChildren(formatCount(value))}
        onCroreDone={() => setCroreDone(true)}
        onFail={() => setFlat(true)}
      />
      <DeskHeader className="absolute inset-x-0 top-0" spot={spot} onGo={go} onOpenWork={() => dialog.current?.showModal()} />
      <main>
        <SheetReader spot={spot} />
        {ready && !spot.open && (
          <div className={`${BOTTOM} pointer-events-none flex flex-wrap items-end justify-between gap-x-6 gap-y-3`}>
            <Tally count={count} />
            <HomeActions onFresh={() => stage.current?.fresh()} onSave={() => stage.current?.save()} onAutomate={() => go({ open: 'crore' })} />
          </div>
        )}
        {study && (
          <div className={BOTTOM}>
            <ProjectActions study={study} spot={spot} onGo={go} />
          </div>
        )}
        {spot.open === 'experience' && (
          <div className={BOTTOM}>
            <ExperienceActions onGo={go} />
          </div>
        )}
        {spot.open === 'contact' && (
          <div className={BOTTOM}>
            <ContactActions onGo={go} />
          </div>
        )}
        {spot.open === 'crore' && (
          <div className={BOTTOM}>
            <CroreNote countRef={croreCount} done={croreDone} onGo={go} />
          </div>
        )}
      </main>
      <WorkDialog ref={dialog} onGo={go} />
    </div>
  )
}

function watchPortrait(onChange: () => void) {
  PORTRAIT.addEventListener('change', onChange)
  return () => PORTRAIT.removeEventListener('change', onChange)
}

function hasWebgl() {
  const context = document.createElement('canvas').getContext('webgl2')
  context?.getExtension('WEBGL_lose_context')?.loseContext()
  return context !== null
}

function isControl(target: EventTarget | null) {
  return target instanceof Element && target.closest('button, a, dialog') !== null
}
