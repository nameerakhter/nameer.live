import { STRIDE } from './renderer'
import { center, inside, type Place, type Rect, type View } from './types'

export const createDog = (size: number) => {
  const data = new Float32Array(STRIDE)
  const at = { x: -100, y: -100, vx: 0, vy: 0, heading: 0 }
  const way = { x: 0.62, y: 0.7, wait: 5 }

  const place = (x: number, y: number) => {
    at.x = x
    at.y = y
    at.heading = 1.9
  }

  const step = (
    dt: number,
    view: View,
    yard: Rect,
    solids: Rect[],
    still: boolean,
  ) => {
    const middle = center(yard)
    const home = inside(view, middle.x, middle.y, -60)
    way.wait -= dt
    if (way.wait < 0) {
      way.x = 0.08 + Math.random() * 0.84
      way.y = 0.5 + Math.random() * 0.4
      way.wait = 3 + Math.random() * 4
    }
    let target: Place = {
      x: view.x + view.w * way.x,
      y: view.y + view.h * way.y,
    }
    if (home) target = greet(yard, view.pointer)
    else if (solids.some((r) => inside(r, target.x, target.y, size))) {
      way.wait = Math.min(way.wait, 0.1)
      if (dt > 0) target = at
    }

    const left = at.y < view.y - 200 || at.y > view.y + view.h + 200
    if (still) Object.assign(at, target)
    else if (left) {
      at.x = Math.min(view.x + view.w - 40, Math.max(view.x + 40, at.x))
      at.y = at.y < view.y ? view.y - 60 : view.y + view.h + 60
    }

    const dx = target.x - at.x
    const dy = target.y - at.y
    const dist = Math.hypot(dx, dy) || 1
    const want = dist < 4 ? 0 : Math.min(size * 7 + dist * 0.35, dist * 3)
    const ease = Math.min(1, dt * 5)
    at.vx += ((dx / dist) * want - at.vx) * ease
    at.vy += ((dy / dist) * want - at.vy) * ease
    at.x += at.vx * dt
    at.y += at.vy * dt
    const v = Math.hypot(at.vx, at.vy) / size
    if (v > 0.25) {
      const to = Math.atan2(-at.vx, at.vy) - at.heading
      at.heading += Math.atan2(Math.sin(to), Math.cos(to)) * Math.min(1, dt * 7)
    }
    data[0] = at.x
    data[1] = at.y
    data[2] = at.heading
    data[3] = size
    data[4] += Math.min(v * 4.5, 19) * dt
    data[5] = Math.min(1, v * 0.5)
  }

  return { data, at, place, step }
}

const greet = (yard: Rect, pointer: Place | null): Place => {
  const middle = center(yard)
  if (!pointer || !inside(yard, pointer.x, pointer.y, 0)) return middle
  const dx = pointer.x - middle.x
  const dy = pointer.y - middle.y
  const d = Math.hypot(dx, dy) || 1
  const reach = Math.min(d, Math.min(yard.w, yard.h) * 0.24)
  return { x: middle.x + (dx / d) * reach, y: middle.y + (dy / d) * reach }
}
