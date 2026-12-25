import { createContext, use, useRef, useState } from 'react'

import type { SoundEngine } from './sound/engine'

import { useMountEffect } from '@/hooks/use-mount-effect'

const KEY = 'story-sound'

export type SoundControl = { on: boolean; toggle: () => void }

export const SoundContext = createContext<SoundControl>({
  on: false,
  toggle: () => {},
})

export const useSound = () => use(SoundContext)

export function useSoundEngine(): SoundControl {
  const context = useRef<AudioContext>(null)
  const engine = useRef<Promise<SoundEngine>>(null)
  const [on, setOn] = useState(false)

  function turnOn() {
    context.current ??= new AudioContext()
    const current = context.current
    void current.resume()
    engine.current ??= import('./sound/engine').then(
      ({ SoundEngine }) => new SoundEngine(current),
    )
    engine.current.then(
      (sound) => sound.start(),
      () => {
        engine.current = null
        setOn(false)
      },
    )
    setOn(true)
    remember('on')
  }

  function turnOff() {
    void engine.current?.then((sound) => sound.stop())
    setOn(false)
    remember('off')
  }

  useMountEffect(function resumeAtFirstGesture() {
    const abort = new AbortController()
    const { signal } = abort
    const wake = (event: Event) => {
      if (event instanceof KeyboardEvent && event.key === 'Escape') return
      abort.abort()
      const { target } = event
      if (target instanceof Element && target.closest('[data-sound]')) return
      if (context.current) void context.current.resume()
      else turnOn()
    }
    if (recall() === 'on') {
      window.addEventListener('pointerup', wake, { signal })
      window.addEventListener('keydown', wake, { signal })
      if (
        'userActivation' in navigator &&
        navigator.userActivation.hasBeenActive
      )
        turnOn()
    }
    return () => {
      abort.abort()
      void engine.current?.then((sound) => sound.dispose())
      engine.current = null
      context.current = null
    }
  })

  return { on, toggle: on ? turnOff : turnOn }
}

function recall() {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}

function remember(value: 'on' | 'off') {
  try {
    localStorage.setItem(KEY, value)
  } catch {
    return
  }
}
