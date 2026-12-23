import type { Place } from './types'

const CONTROLS = 'a, button, input, label, [popover]'

export const trackPointer = (signal: AbortSignal) => {
  const pointer: { at: Place | null; pressed: boolean } = {
    at: null,
    pressed: false,
  }
  const follow = (e: PointerEvent) => {
    pointer.at = { x: e.clientX, y: e.clientY }
  }
  const press = (e: PointerEvent) => {
    follow(e)
    pointer.pressed = !(
      e.target instanceof Element && e.target.closest(CONTROLS)
    )
  }
  const release = (e: PointerEvent) => {
    pointer.pressed = false
    if (e.pointerType !== 'mouse') pointer.at = null
  }
  const leave = () => {
    pointer.at = null
    pointer.pressed = false
  }
  addEventListener('pointermove', follow, { passive: true, signal })
  addEventListener('pointerdown', press, { passive: true, signal })
  addEventListener('pointerup', release, { signal })
  addEventListener('pointercancel', release, { signal })
  document.documentElement.addEventListener('pointerleave', leave, { signal })
  return pointer
}
