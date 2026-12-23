export type Vec = readonly [number, number, number]

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}

export const add = (a: Vec, b: Vec): Vec => [
  a[0] + b[0],
  a[1] + b[1],
  a[2] + b[2],
]
export const mix = (a: Vec, b: Vec, t: number): Vec => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
]

export function random(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const hash = (x: number, y: number) => {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

export function noise(x: number, y: number) {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const u = smooth(0, 1, x - xi)
  const v = smooth(0, 1, y - yi)
  return lerp(
    lerp(hash(xi, yi), hash(xi + 1, yi), u),
    lerp(hash(xi, yi + 1), hash(xi + 1, yi + 1), u),
    v,
  )
}

export function fbm(x: number, y: number, octaves = 4) {
  let sum = 0
  let amp = 0.5
  for (let i = 0; i < octaves; i++) {
    sum += noise(x, y) * amp
    x = x * 2.03 + 17.1
    y = y * 2.03 + 9.7
    amp *= 0.5
  }
  return sum
}

export function ridged(x: number, y: number, octaves = 5) {
  let sum = 0
  let amp = 0.55
  let weight = 1
  for (let i = 0; i < octaves; i++) {
    const n = 1 - Math.abs(noise(x, y) * 2 - 1)
    const v = n * n * weight
    sum += v * amp
    weight = clamp(v * 1.8)
    x = x * 2.07 + 31.4
    y = y * 2.07 + 11.3
    amp *= 0.5
  }
  return sum
}
