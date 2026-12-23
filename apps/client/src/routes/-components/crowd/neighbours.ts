import type { Rect } from './types'

type Bodies = {
  x: Float32Array
  y: Float32Array
  shade: Float32Array
  active: (i: number) => boolean
}

export const createNeighbours = (total: number, height: number) => {
  const chain = new Int32Array(total)
  const cell = height * 0.62
  const reach = height * 0.31
  let heads = new Int32Array(0)

  return (
    { x, y, shade, active }: Bodies,
    view: Rect,
    sun: [number, number],
    still: boolean,
  ) => {
    const left = view.x - 100
    const top = view.y - 100
    const cols = Math.ceil((view.w + 200) / cell)
    const rows = Math.ceil((view.h + 200) / cell)
    if (heads.length !== cols * rows) heads = new Int32Array(cols * rows)
    heads.fill(-1)

    const cellOf = (i: number) => {
      const c = Math.floor((x[i] - left) / cell)
      const r = Math.floor((y[i] - top) / cell)
      return c < 1 || r < 1 || c >= cols - 1 || r >= rows - 1
        ? -1
        : r * cols + c
    }

    for (let i = 0; i < total; i++) {
      const c = active(i) ? cellOf(i) : -1
      if (c < 0) continue
      chain[i] = heads[c]
      heads[c] = i
    }

    const length = Math.hypot(sun[0], sun[1])
    for (let i = 0; i < total; i++) {
      const c = active(i) ? cellOf(i) : -1
      if (c < 0) continue
      let dark = 0
      for (let r = -1; r <= 1; r++) {
        for (let q = -1; q <= 1; q++) {
          for (let j = heads[c + r * cols + q]; j >= 0; j = chain[j]) {
            if (j === i) continue
            const dx = x[i] - x[j]
            const dy = y[i] - y[j]
            const d = Math.hypot(dx, dy) || 0.01
            if (!still && d < reach) {
              const push = ((reach - d) / d) * 0.16
              x[i] += dx * push
              y[i] += dy * push
            }
            const along = (dx * sun[0] + dy * sun[1]) / length
            const across = Math.abs(dx * sun[1] - dy * sun[0]) / length
            if (along > 0 && across < height * 0.14) {
              dark = Math.max(dark, 0.62 - along / length / height)
            }
          }
        }
      }
      shade[i] += (dark - shade[i]) * (still ? 1 : 0.2)
    }
  }
}
