type Span = { top: number; release: number; end: number }

const MOMENT_SHARE = 0.7

export function createScrollClock(chapters: readonly HTMLElement[]) {
  let spans: Span[] = []

  const measure = () => {
    spans = chapters.map((chapter) => {
      const moment = chapter.querySelector('[data-moment]') ?? chapter
      const top = chapter.getBoundingClientRect().top + scrollY
      return {
        top,
        release: moment.getBoundingClientRect().bottom + scrollY - innerHeight,
        end: top + chapter.offsetHeight,
      }
    })
  }

  const read = () => {
    const index = Math.max(
      0,
      spans.filter((span) => scrollY >= span.top - 1).length - 1,
    )
    const { top, release, end } = spans[index]
    const local =
      scrollY < release
        ? (Math.max(0, scrollY - top) / (release - top)) * MOMENT_SHARE
        : MOMENT_SHARE +
          ((scrollY - release) / (end - release)) * (1 - MOMENT_SHARE)
    return index + local
  }

  measure()
  return { measure, read }
}
