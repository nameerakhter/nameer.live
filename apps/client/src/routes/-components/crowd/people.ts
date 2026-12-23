import { createNeighbours } from './neighbours'
import { STRIDE } from './renderer'
import {
  inside,
  type Formation,
  type Goal,
  type Place,
  type Rect,
  type View,
} from './types'
import { LOOK, dress, dressLead } from './wardrobe'

type Slots = { owner: Int32Array; places: Place[]; open: number }

type Surroundings = {
  solids: Rect[]
  sun: [number, number]
  dog: Place
  still: boolean
}

const FREE = -1
const WANDER = -2
const NEAR = 60

export type People = ReturnType<typeof createPeople>

export const createPeople = (
  total: number,
  wanderers: number,
  height: number,
) => {
  const field = () => new Float32Array(total)
  const x = field()
  const y = field()
  const vx = field()
  const vy = field()
  const heading = field()
  const phase = field()
  const stride = field()
  const raise = field()
  const shade = field()
  const size = field()
  const grow = field().fill(1)
  const speed = field()
  const wayX = field()
  const wayY = field()
  const wait = field()
  const fresh = new Uint8Array(total)
  const home = new Int16Array(total).fill(FREE)
  const slot = new Int32Array(total)
  const family = new Uint8Array(total)
  const look = new Float32Array(total * LOOK)
  const data = new Float32Array(total * STRIDE)
  const settle = createNeighbours(total, height)
  const goal: Goal = { x: 0, y: 0, scale: 1 }
  let formations: Formation[] = []
  let slots: Slots[] = []

  for (let i = 0; i < total; i++) {
    family[i] = i % 4
    dress(look, i, family[i])
    size[i] =
      height *
      (Math.random() < 0.09
        ? 0.66 + Math.random() * 0.12
        : 0.92 + Math.random() * 0.16)
    speed[i] = 0.8 + Math.random() * 0.45
    phase[i] = Math.random() * 6.28
    heading[i] = Math.random() * 6.28
    if (i < wanderers) home[i] = WANDER
  }

  const setFormations = (next: Formation[]) => {
    slots = next.map((f, k) => {
      const old = slots[k] as Slots | undefined
      if (old?.owner.length === f.count) return old
      old?.owner.forEach((i) => {
        if (i >= 0) home[i] = FREE
      })
      return {
        owner: new Int32Array(f.count).fill(-1),
        places: [],
        open: f.count,
      }
    })
    formations = next
    for (const f of formations) f.dirty = true
  }

  const scatter = (view: Rect) => {
    for (let i = 0; i < total; i++) {
      x[i] = view.x + (Math.random() * 1.2 - 0.1) * view.w
      y[i] = view.y + (Math.random() * 1.2 - 0.1) * view.h
      wayX[i] = x[i]
      wayY[i] = y[i]
    }
    x[0] = view.x + view.w / 2
    y[0] = view.y + view.h * 0.49
    wait[0] = 4
    heading[0] = 0.5
    dressLead(look)
  }

  const visible = (f: Formation, view: Rect) =>
    f.rect.y < view.y + view.h + NEAR && f.rect.y + f.rect.h > view.y - NEAR

  const recruit = (view: Rect) => {
    formations.forEach((f, k) => {
      const s = slots[k]
      if (s.open === 0 || !visible(f, view)) return
      let next = wanderers
      const findFree = (n: number) => {
        for (; next < total; next++) {
          if (f.accepts && !f.accepts(family[next], n)) continue
          const h = home[next]
          if (h === FREE || !visible(formations[h], view)) return next++
        }
        return -1
      }
      for (let n = 0; n < f.count; n++) {
        if (s.owner[n] >= 0) continue
        const i = findFree(n)
        if (i < 0) {
          next = wanderers
          continue
        }
        const old = home[i]
        if (old >= 0) {
          slots[old].owner[slot[i]] = -1
          slots[old].open++
        }
        home[i] = k
        slot[i] = n
        fresh[i] = 1
        s.owner[n] = i
        s.open--
        f.dirty = true
      }
    })
  }

  const rearrange = () => {
    formations.forEach((f, k) => {
      if (!f.dirty || !f.arrange) return
      f.dirty = false
      const owners = Array.from(slots[k].owner).filter((i) => i >= 0)
      const places = f.arrange({ owners, family, match })
      slots[k].places = []
      owners.forEach((i, n) => {
        slots[k].places[slot[i]] = places[n]
      })
    })
  }

  const match = (owners: number[], places: Place[]) => {
    const band = height * 3
    const order = (px: number, py: number) => Math.floor(px / band) * 1e5 + py
    const from = owners
      .map((i, n) => ({ n, key: order(x[i], y[i]) }))
      .sort((a, b) => a.key - b.key)
    const to = [...places].sort((a, b) => order(a.x, a.y) - order(b.x, b.y))
    const out: Place[] = []
    from.forEach((person, rank) => {
      out[person.n] = to[Math.floor((rank / from.length) * to.length)]
    })
    return out
  }

  const appear = (i: number, view: Rect, moving: boolean) => {
    fresh[i] = 0
    vx[i] = vy[i] = 0
    if (moving) {
      x[i] = goal.x
      y[i] = goal.y
      grow[i] = 0
      return
    }
    if (inside(view, x[i], y[i], 40)) return
    const left = goal.x < view.x + view.w / 2
    const away = 20 + Math.random() * 240
    x[i] = left ? view.x - away : view.x + view.w + away
    y[i] = goal.y + (Math.random() - 0.5) * height * 3
  }

  const step = (dt: number, time: number, view: View, around: Surroundings) => {
    recruit(view)
    rearrange()
    const push = height * 2.5
    const ease = Math.min(1, dt * 7)

    for (let i = 0; i < total; i++) {
      const h = home[i]
      if (h === FREE) continue
      const f = h >= 0 ? formations[h] : undefined
      if (f && !visible(f, view)) continue
      goal.scale = 1
      let face: number | undefined

      if (!f) wander(i, dt, view, around)
      else if (f.move) f.move(slot[i], time, goal)
      else {
        const place = slots[h].places[slot[i]] as Place | undefined
        if (!place) continue
        goal.x = place.x
        goal.y = place.y
        face = place.face
      }

      const moving = Boolean(f?.move)
      const lift = f?.cheer ? 1 : (f?.raise?.(goal.x, goal.y, time) ?? 0)

      if (around.still) {
        if (moving) heading[i] = headingOf(f, i, time)
        x[i] = goal.x
        y[i] = goal.y
        grow[i] = goal.scale
        stride[i] = moving ? 0.7 : 0
        raise[i] = lift
        if (face !== undefined) heading[i] = face
        fresh[i] = 0
        continue
      }

      const jumped =
        moving && Math.hypot(goal.x - x[i], goal.y - y[i]) > height * 14
      if (fresh[i] || jumped) appear(i, view, moving)

      const dx = goal.x - x[i]
      const dy = goal.y - y[i]
      const dist = Math.hypot(dx, dy)
      const top = f
        ? height * (17 + dist * 0.028) * speed[i]
        : height * 1.7 * speed[i]
      const want = Math.min(top, dist * 4.2)
      let wx = dist > 0.6 ? (dx / dist) * want : 0
      let wy = dist > 0.6 ? (dy / dist) * want : 0

      if (!f) {
        for (const r of around.solids) {
          if (!inside(r, x[i], y[i], height * 0.5)) continue
          const [ox, oy] = wayOut(r, x[i], y[i])
          wx = ox * height * 9
          wy = oy * height * 9
          wayX[i] = x[i] + ox * height * 9
          wayY[i] = y[i] + oy * height * 9
        }
      }

      const p = view.pointer
      if (p) {
        const px = x[i] - p.x
        const py = y[i] - p.y
        const d = Math.hypot(px, py) || 1
        if (view.pressed && d < push * 5) {
          if (d > height * 1.2) {
            wx = (-px / d) * height * 13
            wy = (-py / d) * height * 13
          }
        } else if (d < push) {
          const force = (1 - d / push) ** 0.7 * height * 26
          wx += (px / d) * force
          wy += (py / d) * force
        }
      }

      const gx = x[i] - around.dog.x
      const gy = y[i] - around.dog.y
      const gap = Math.hypot(gx, gy) || 1
      if (gap < height * 1.7) {
        const force = (1 - gap / (height * 1.7)) * height * 22
        wx += (gx / gap) * force
        wy += (gy / gap) * force
      }

      vx[i] += (wx - vx[i]) * ease
      vy[i] += (wy - vy[i]) * ease
      x[i] += vx[i] * dt
      y[i] += vy[i] * dt
      grow[i] += (goal.scale - grow[i]) * Math.min(1, dt * 9)

      const v = Math.hypot(vx[i], vy[i]) / height
      phase[i] += Math.min(v * 4.4, 21) * dt
      stride[i] += (Math.min(1, v * 0.62) - stride[i]) * ease
      raise[i] += (lift - raise[i]) * Math.min(1, dt * (3 + speed[i] * 5))
      const sway = Math.sin(time * 0.23 * speed[i] + i)
      if (v > 0.35) turn(i, Math.atan2(-vx[i], vy[i]), dt * 11)
      else if (face !== undefined) turn(i, face + sway * 0.3, dt * 4)
      else if (f) turn(i, sway * 1.7, dt * 1.6)
    }

    settle(
      { x, y, shade, active: (i) => home[i] !== FREE },
      view,
      around.sun,
      around.still,
    )
  }

  const headingOf = (f: Formation | undefined, i: number, time: number) => {
    const now = { x: goal.x, y: goal.y, scale: goal.scale }
    f?.move?.(slot[i], time + 0.1, goal)
    const angle = Math.atan2(now.x - goal.x, goal.y - now.y)
    Object.assign(goal, now)
    return angle
  }

  const turn = (i: number, to: number, rate: number) => {
    const d = Math.atan2(Math.sin(to - heading[i]), Math.cos(to - heading[i]))
    heading[i] += d * Math.min(1, rate)
  }

  const wander = (i: number, dt: number, view: Rect, around: Surroundings) => {
    wait[i] -= dt
    const lost = !inside(view, x[i], y[i], 140)
    if (lost) {
      const above = y[i] < view.y
      x[i] = view.x + Math.random() * view.w
      y[i] = above
        ? view.y + view.h + 20 + Math.random() * 60
        : view.y - 20 - Math.random() * 60
    }
    const blocked = () =>
      around.solids.some((r) => inside(r, wayX[i], wayY[i], height))
    if (lost || wait[i] <= 0 || (around.still && blocked())) {
      for (let k = 0; k < 8; k++) {
        wayX[i] = view.x + Math.random() * view.w
        wayY[i] = view.y + Math.random() * view.h
        if (!blocked()) break
      }
      wait[i] = 5 + Math.random() * 9
    }
    goal.x = wayX[i]
    goal.y = wayY[i]
  }

  const pack = (view: Rect) => {
    let n = 0
    for (let i = 0; i < total; i++) {
      if (home[i] === FREE || grow[i] < 0.03) continue
      if (!inside(view, x[i], y[i], height * 3)) continue
      const o = n * STRIDE
      data[o] = x[i]
      data[o + 1] = y[i]
      data[o + 2] = heading[i]
      data[o + 3] = size[i] * grow[i]
      data[o + 4] = phase[i]
      data[o + 5] = stride[i]
      data[o + 6] = raise[i]
      data[o + 7] = shade[i]
      for (let k = 0; k < LOOK; k++) data[o + 8 + k] = look[i * LOOK + k]
      n++
    }
    return n
  }

  return { data, setFormations, scatter, step, pack }
}

const wayOut = (r: Rect, x: number, y: number): [number, number] => {
  const sides = [x - r.x, r.x + r.w - x, y - r.y, r.y + r.h - y]
  const near = sides.indexOf(Math.min(...sides))
  if (near === 0) return [-1, 0]
  if (near === 1) return [1, 0]
  return near === 2 ? [0, -1] : [0, 1]
}
