import { useSyncExternalStore } from 'react'

export function useViewport() {
  const width = useSyncExternalStore(
    subscribe,
    () => document.documentElement.clientWidth,
  )
  const rem = useSyncExternalStore(subscribe, () =>
    parseFloat(getComputedStyle(document.documentElement).fontSize),
  )
  return { width, rem }
}

function subscribe(onChange: () => void) {
  const observer = new ResizeObserver(onChange)
  observer.observe(document.documentElement)
  return () => observer.disconnect()
}
