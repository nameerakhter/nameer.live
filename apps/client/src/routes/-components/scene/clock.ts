type Tween = { elapsed: number; seconds: number; step: (t: number) => void; finish: () => void }

const tweens = new Set<Tween>()

export function tween(seconds: number, step: (t: number) => void) {
  return new Promise<void>((resolve) => {
    tweens.add({ elapsed: 0, seconds, step, finish: resolve })
  })
}

export function wait(seconds: number) {
  return tween(seconds, () => {})
}

export function stopTweens() {
  tweens.clear()
}

export function advanceTweens(delta: number) {
  for (const item of tweens) {
    item.elapsed += delta
    const t = Math.min(item.elapsed / item.seconds, 1)
    item.step(t)
    if (t < 1) continue
    tweens.delete(item)
    item.finish()
  }
}

export const easeIn = (t: number) => t * t * t
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 4)
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
