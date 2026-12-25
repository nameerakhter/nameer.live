import type { Frame, Rect } from './reels'

const WHOLE: Rect = [0, 0, 1, 1]
export const NARROW = 560

export const wideRect = (frame: Frame) => frame.at ?? WHOLE
export const closeRect = (frame: Frame) => frame.close ?? wideRect(frame)

export function fit(frame: Frame, width: number, height: number) {
  const [x, y, w, h] = width < NARROW ? closeRect(frame) : wideRect(frame)
  const scale = Math.min(width / (w * frame.width), height / (h * frame.height))
  const size = { width: frame.width * scale, height: frame.height * scale }
  return {
    ...size,
    left: settle(width - size.width, width / 2 - (x + w / 2) * size.width),
    top: settle(height - size.height, height / 2 - (y + h / 2) * size.height),
  }
}

function settle(gap: number, wanted: number) {
  const low = Math.min(gap, gap / 2)
  const high = Math.max(0, gap / 2)
  return Math.min(high, Math.max(low, wanted))
}
