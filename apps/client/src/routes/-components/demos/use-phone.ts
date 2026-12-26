import { useSyncExternalStore } from 'react'

// Keep in step with the phone rules in globals.css.
const PHONE = '(max-aspect-ratio: 1/1), (max-height: 500px)'

function subscribe(onChange: () => void) {
  const query = window.matchMedia(PHONE)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

export function usePhone() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(PHONE).matches,
    () => false,
  )
}
