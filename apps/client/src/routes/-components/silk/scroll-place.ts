export type ScrollPlace = { stop: number; beat: number }

const REST = 0.3
const TRAVEL = 0.6

export function measureSections(sections: readonly HTMLElement[]) {
  const screen = sections[sections.length - 1].offsetHeight
  const tops = sections.map((section) => section.offsetTop)
  return { screen, tops }
}

export type Measure = ReturnType<typeof measureSections>

export function placeAt(
  y: number,
  { screen, tops }: Measure,
  beats: readonly number[],
): ScrollPlace {
  for (let i = tops.length - 1; i > 0; i--) {
    if (y >= tops[i]) {
      return { stop: i, beat: beatAt((y - tops[i]) / (screen * 0.5), beats[i]) }
    }
    if (y > tops[i] - screen) {
      const stop = i - (tops[i] - y) / screen
      return { stop, beat: stop > i - 0.5 ? 0 : beats[i - 1] }
    }
  }
  return { stop: 0, beat: 0 }
}

function beatAt(raw: number, total: number) {
  if (raw >= total) return total
  const whole = Math.floor(raw)
  const travel = Math.min(1, Math.max(0, (raw - whole - REST) / TRAVEL))
  return whole + travel * travel * (3 - 2 * travel)
}
