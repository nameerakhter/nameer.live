export const TIERS = 13
export const TIER_H = 2.25
export const LEDGE = 1.35
export const BASE = 12
export const RISE = 0.25
export const RUN = 0.2
export const STEPS = 8
export const LANDING = 0.6
export const FLIGHT_DEPTH = 0.92
export const PITCH = 4.1
export const TOP = TIERS * TIER_H
export const RIM = BASE + (TIERS - 1) * LEDGE
export const ARCADE = RIM + 3.4
export const ARCADE_H = 4.4
export const ARCH_W = 2.6
export const WATER = 0.86
export const LAMP_COUNT = 10_000
export const PROBE = {
  nx: 48,
  ny: 32,
  nz: 48,
  half: 35,
  y0: 0,
  y1: 37,
} as const
export const SUN_MORNING = normalize([0.86, 0.4, -0.2])
export const SUN_LATE = normalize([-0.52, 0.62, 0.58])

export enum Kind {
  Block = 0,
  Tread = 1,
  Slab = 2,
  Mortar = 3,
  Cloth = 4,
  Trim = 5,
  Clay = 6,
  Masonry = 7,
  Skin = 8,
  Hair = 9,
  Crowd = 10,
  Fur = 11,
}

export type Box = {
  x: number
  y: number
  z: number
  sx: number
  sy: number
  sz: number
  turn: number
  kind: Kind
}
export const FIGURE = [-4.1, 2.25, -11.42] as const
export const DOG = [
  2 * PITCH,
  4 * TIER_H,
  -(BASE + 3 * LEDGE - FLIGHT_DEPTH / 2),
] as const
export const FIRST_LAMP = [
  FIGURE[0],
  FIGURE[1] + 1.12,
  FIGURE[2] + 0.36,
] as const

export type Lamp = { x: number; y: number; z: number }

const FLIGHT_HALF = LANDING / 2 + STEPS * RUN

export function normalize(v: number[]): [number, number, number] {
  const l = Math.hypot(v[0], v[1], v[2])
  return [v[0] / l, v[1] / l, v[2] / l]
}

export const wallAt = (tier: number) => BASE + tier * LEDGE

export const flightsAt = (tier: number) =>
  Math.floor((wallAt(tier) - FLIGHT_DEPTH - 0.1 - FLIGHT_HALF) / PITCH)

function flightHeight(u: number) {
  const a = Math.abs(u)
  if (a <= LANDING / 2) return TIER_H
  const i = Math.floor((a - LANDING / 2) / RUN)
  return i < STEPS ? (STEPS - i) * RISE : 0
}

export function groundHeight(x: number, z: number) {
  const ax = Math.abs(x)
  const az = Math.abs(z)
  const d = Math.max(ax, az)
  const u = ax > az ? z : x
  if (d >= RIM) return TOP
  const tier = d < BASE ? 0 : Math.floor((d - BASE) / LEDGE) + 1
  const base = tier * TIER_H
  if (d < wallAt(tier) - FLIGHT_DEPTH) return base
  const m = Math.round(u / PITCH)
  if (Math.abs(m) > flightsAt(tier)) return base
  return base + flightHeight(u - m * PITCH)
}

export function isSolid(x: number, y: number, z: number) {
  if (y <= groundHeight(x, z)) return true
  const d = Math.max(Math.abs(x), Math.abs(z))
  if (d < ARCADE || y > TOP + ARCADE_H + 1) return false
  if (d > ARCADE + 3 || y > TOP + ARCADE_H - 0.4) return true
  if (d > ARCADE + 0.5) return false
  const u = Math.abs(x) > Math.abs(z) ? z : x
  const a = Math.abs(u - Math.round(u / ARCH_W) * ARCH_W)
  return a > 0.95 || y > TOP + 3.4 - a * a
}

export function random(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function buildBoxes(): Box[] {
  const rnd = random(7)
  const boxes: Box[] = []
  const jitter = (a: number) => (rnd() - 0.5) * 2 * a

  for (let side = 0; side < 4; side++) {
    const add = (
      u: number,
      y: number,
      d: number,
      sx: number,
      sy: number,
      sz: number,
      kind: Kind,
      wobble = 0,
    ) => {
      const turn = (side * Math.PI) / 2
      const c = Math.cos(turn)
      const s = Math.sin(turn)
      boxes.push({
        x: u * c - d * s,
        y,
        z: -u * s - d * c,
        sx,
        sy,
        sz,
        turn: turn + jitter(wobble),
        kind,
      })
    }

    for (let t = 0; t < TIERS; t++) {
      const wall = wallAt(t)
      const base = t * TIER_H
      const n = flightsAt(t)
      add(
        0,
        base + TIER_H / 2 - 0.05,
        wall + 0.55,
        wall * 2 + 1.2,
        TIER_H - 0.1,
        1,
        Kind.Mortar,
      )

      const courses = 5
      const h = TIER_H / courses
      for (let c = 0; c < courses; c++) {
        let u = -wall - rnd() * 0.4
        while (u < wall) {
          const w = 0.42 + rnd() * 0.62
          const mid = u + w / 2
          const m = Math.round(mid / PITCH)
          const du = Math.abs(mid - m * PITCH) + w / 2
          const hidden = Math.abs(m) <= n && flightHeight(du) >= (c + 1) * h
          if (!hidden)
            add(
              mid,
              base + (c + 0.5) * h,
              wall + 0.12 + jitter(0.03),
              w - 0.018,
              h - 0.018,
              0.3,
              Kind.Block,
              0.008,
            )
          u += w
        }
      }

      for (let m = -n; m <= n; m++) {
        const cu = m * PITCH
        const mid = wall - FLIGHT_DEPTH / 2
        add(
          cu,
          base + TIER_H / 2 - 0.05,
          mid,
          LANDING,
          TIER_H - 0.1,
          FLIGHT_DEPTH,
          Kind.Masonry,
        )
        add(
          cu,
          base + TIER_H - 0.05,
          mid - 0.02,
          LANDING + 0.06,
          0.1,
          FLIGHT_DEPTH + 0.08,
          Kind.Tread,
          0.006,
        )
        for (let i = 0; i < STEPS; i++) {
          const top = (STEPS - i) * RISE
          for (const sign of [-1, 1]) {
            const u = cu + sign * (LANDING / 2 + (i + 0.5) * RUN)
            if (top > 0.1)
              add(
                u,
                base + (top - 0.08) / 2,
                mid,
                RUN,
                top - 0.08,
                FLIGHT_DEPTH,
                Kind.Masonry,
              )
            add(
              u + sign * 0.012,
              base + top - 0.045 + jitter(0.005),
              mid - 0.02 + jitter(0.012),
              RUN + 0.03,
              0.09,
              FLIGHT_DEPTH + 0.06,
              Kind.Tread,
              0.012,
            )
          }
        }
      }

      const last = t === TIERS - 1
      let u = -wall - LEDGE
      while (u < wall + LEDGE) {
        const w = 0.8 + rnd() * 0.7
        const depth = last ? 1.2 : LEDGE + 0.1
        add(
          u + w / 2,
          base + TIER_H - 0.06 + jitter(0.006),
          wall - 0.07 + depth / 2 + jitter(0.012),
          w - 0.012,
          0.12,
          depth,
          Kind.Slab,
          0.003,
        )
        u += w
      }
    }

    for (let row = 0; row < 5; row++) {
      let u = -ARCADE - 3
      while (u < ARCADE + 3) {
        const w = 0.9 + rnd() * 0.6
        add(
          u + w / 2,
          TOP - 0.06 + jitter(0.004),
          RIM + 1.7 + row * 1.12,
          w - 0.012,
          0.12,
          1.1,
          Kind.Slab,
        )
        u += w
      }
    }
  }
  boxes.push({
    x: 0,
    y: -0.1,
    z: 0,
    sx: BASE * 2 + 1,
    sy: 0.2,
    sz: BASE * 2 + 1,
    turn: 0,
    kind: Kind.Mortar,
  })
  return boxes
}

export function buildLamps(): Lamp[] {
  const [fx, fy, fz] = FIRST_LAMP
  const lamps: Lamp[] = [{ x: fx, y: fy, z: fz }]
  const place = (side: number, u: number, y: number, d: number) => {
    const c = Math.cos((side * Math.PI) / 2)
    const s = Math.sin((side * Math.PI) / 2)
    lamps.push({ x: u * c - d * s, y, z: -u * s - d * c })
  }
  for (let side = 0; side < 4; side++) {
    for (let t = 0; t < TIERS; t++) {
      const d = wallAt(t) - FLIGHT_DEPTH + 0.1
      const n = flightsAt(t)
      for (let m = -n; m <= n; m++) {
        place(side, m * PITCH, (t + 1) * TIER_H, d)
        for (let i = 0; i < STEPS; i++) {
          const y = t * TIER_H + (STEPS - i) * RISE
          if (y < WATER + 0.1) continue
          const off = LANDING / 2 + (i + 0.5) * RUN
          place(side, m * PITCH + off, y, d)
          place(side, m * PITCH - off, y, d)
        }
      }
    }
    for (let u = -RIM + 0.4; u < RIM - 0.2; u += 0.4)
      place(side, u, TOP, RIM + 0.12)
    for (let u = -ARCADE + 0.6; u < ARCADE - 0.3; u += 0.62)
      place(side, u, TOP + ARCADE_H + 0.15, ARCADE + 0.02)
  }
  const rnd = random(21)
  while (lamps.length < LAMP_COUNT) {
    const x = (rnd() * 2 - 1) * (BASE - 1.4)
    const z = (rnd() * 2 - 1) * (BASE - 1.4)
    const flow =
      Math.sin(x * 0.55 + Math.sin(z * 0.42) * 1.9) *
      Math.cos(z * 0.5 - x * 0.18)
    if (rnd() < 0.06 + 1.2 * Math.max(0, flow)) lamps.push({ x, y: WATER, z })
  }
  return lamps
}
