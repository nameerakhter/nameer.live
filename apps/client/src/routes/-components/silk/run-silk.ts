import { PRINTS } from './prints'
import { measureSections, placeAt } from './scroll-place'
import { createStage, type Palette } from './stage'

const LANDING_MS = 1500

export async function runSilk(
  root: HTMLElement,
  canvas: HTMLCanvasElement,
  signal: AbortSignal,
) {
  await Promise.all([
    document.fonts.load('400 100px "Rozha One"'),
    document.fonts.load('500 20px Hind'),
  ])
  if (signal.aborted) return

  const isStill = matchMedia('(prefers-reduced-motion: reduce)').matches
  const sections = PRINTS.map(({ id }) => findSection(root, id))
  const stage = createStage(canvas, sections.map(readPalette), isStill)
  let measure = measureSections(sections)
  let beats = countBeats()
  let frame = 0
  let near = -1
  let shown = -1
  const born = performance.now()

  function countBeats() {
    const isTall = innerHeight > innerWidth
    return PRINTS.map(({ spreads }) =>
      isTall ? spreads.tall.length : spreads.wide.length,
    )
  }

  function fit() {
    stage.resize()
    measure = measureSections(sections)
    beats = countBeats()
  }

  function tick(now: number) {
    frame = requestAnimationFrame(tick)
    const place = placeAt(scrollY, measure, beats)
    const seen = stage.render(now, place)
    const nextNear = Math.round(seen.stop)
    if (nextNear !== near) {
      near = nextNear
      root.dataset.print = PRINTS[near].id
    }
    const isSettled = Math.abs(seen.stop - near) < 0.07
    const isReadable = beats[near] === 0 || seen.beat > 0.86
    const hasLanded = isStill || now - born > LANDING_MS
    const nextShown = isSettled && isReadable && hasLanded ? near : -1
    if (nextShown !== shown) {
      sections[shown]?.removeAttribute('data-shown')
      sections[nextShown]?.setAttribute('data-shown', '')
      shown = nextShown
    }
  }

  function revealFocused({ target }: FocusEvent) {
    const index = sections.findIndex(
      (section) => target instanceof Node && section.contains(target),
    )
    if (index < 0 || index === shown) return
    const intoFirstBeat = beats[index] > 0 ? measure.screen * 0.5 : 0
    scrollTo({ top: measure.tops[index] + intoFirstBeat, behavior: 'instant' })
  }

  function grab({ target }: PointerEvent) {
    if (target instanceof Element && target.closest('.caption, header')) return
    stage.pointer.grab(true)
  }

  const observer = new ResizeObserver(fit)
  observer.observe(canvas)
  observer.observe(root)
  root.addEventListener('focusin', revealFocused, { signal })
  root.addEventListener('pointerdown', grab, { signal })
  addEventListener('pointermove', stage.pointer.move, { signal })
  addEventListener('pointerup', stage.pointer.release, { signal })
  addEventListener('pointercancel', stage.pointer.release, { signal })
  document.addEventListener('pointerleave', stage.pointer.leave, { signal })
  signal.addEventListener('abort', () => {
    cancelAnimationFrame(frame)
    observer.disconnect()
    stage.dispose()
  })

  fit()
  root.dataset.hung = ''
  frame = requestAnimationFrame(tick)
}

function findSection(root: HTMLElement, id: string) {
  const section = root.querySelector<HTMLElement>(`section[data-print="${id}"]`)
  if (!section) throw new Error(`No section for print: ${id}`)
  return section
}

function readPalette(section: HTMLElement): Palette {
  const style = getComputedStyle(section)
  const read = (name: string) => style.getPropertyValue(name).trim()
  return {
    ground: read('--ground'),
    ink: read('--ink'),
    wall: read('--wall'),
  }
}
