import { useSyncExternalStore } from 'react'

export function useViewport() {
  const width = useSyncExternalStore(
    subscribe,
    () => document.documentElement.clientWidth,
  )
  const rem = useSyncExternalStore(subscribe, () =>
    parseFloat(getComputedStyle(document.documentElement).fontSize),
  )
  const height = useSyncExternalStore(subscribe, () =>
    width < 768 ? 0 : window.innerHeight,
  )
  return { width, height, rem }
}

function subscribe(onChange: () => void) {
  const observer = new ResizeObserver(onChange)
  observer.observe(document.documentElement)
  window.addEventListener('resize', onChange)
  return () => {
    observer.disconnect()
    window.removeEventListener('resize', onChange)
  }
}
