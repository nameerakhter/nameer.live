import type * as THREE from 'three'

const SHARPEST = 1.7
const SOFTEST = 1
const SLOW_FRAME = 21

export function createSharpness(renderer: THREE.WebGLRenderer) {
  let limit = SHARPEST
  let frames = 0
  let since = 0

  function resize(width: number, height: number) {
    renderer.setPixelRatio(Math.min(devicePixelRatio, limit))
    renderer.setSize(width, height, false)
  }

  function update(now: number) {
    if (++frames < 60) return
    const average = (now - since) / frames
    if (since && average > SLOW_FRAME && average < 200 && limit > SOFTEST) {
      limit = Math.max(SOFTEST, limit - 0.35)
      renderer.setPixelRatio(Math.min(devicePixelRatio, limit))
    }
    since = now
    frames = 0
  }

  return { resize, update }
}
