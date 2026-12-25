export function showBehind(element: Element | null) {
  if (!element) return
  const { top, bottom } = element.getBoundingClientRect()
  if (bottom < 0 || top > window.innerHeight)
    element.scrollIntoView({ block: 'center' })
}
