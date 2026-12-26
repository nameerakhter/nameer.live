import { useCallback, useSyncExternalStore } from 'react'

export function useReached(id: string) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const abort = new AbortController()
      const options = { passive: true, signal: abort.signal }
      window.addEventListener('scroll', onChange, options)
      window.addEventListener('resize', onChange, options)
      return () => abort.abort()
    },
    // A new id means a new page, so React must read the position again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [id],
  )
  return useSyncExternalStore(subscribe, () => isReached(id))
}

function isReached(id: string) {
  const element = document.getElementById(id)
  if (!element) return false
  return element.getBoundingClientRect().top < window.innerHeight / 2
}
