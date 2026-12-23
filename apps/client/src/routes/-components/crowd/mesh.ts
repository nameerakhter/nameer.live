type Vec3 = [number, number, number]

export const PART = {
  torso: 0,
  skin: 1,
  hair: 2,
  armL: 3,
  armR: 4,
  legL: 5,
  legR: 6,
  skirt: 7,
  umbrella: 8,
  bag: 9,
  dogBody: 20,
  dogHead: 21,
  dogEar: 22,
  dogLegA: 23,
  dogLegB: 24,
  dogTail: 25,
} as const

export const buildPerson = () => {
  const out: number[] = []
  loft(out, PART.torso, 10, [
    { c: [0, 0, 0.44], rx: 0.085, ry: 0.062 },
    { c: [0, 0, 0.52], rx: 0.092, ry: 0.066 },
    { c: [0, 0, 0.7], rx: 0.115, ry: 0.072 },
    { c: [0, 0, 0.79], rx: 0.122, ry: 0.064 },
    { c: [0, 0, 0.835], rx: 0.07, ry: 0.045 },
    { c: [0, 0, 0.85], rx: 0, ry: 0 },
  ])
  ball(out, PART.skin, [0, 0.012, 0.915], [0.066, 0.072, 0.08], 8, 5)
  ball(out, PART.hair, [0, -0.008, 0.93], [0.074, 0.08, 0.08], 9, 5)
  for (const side of [-1, 1]) {
    loft(out, side < 0 ? PART.armL : PART.armR, 6, [
      { c: [side * 0.13, 0, 0.8], rx: 0, ry: 0 },
      { c: [side * 0.132, 0, 0.785], rx: 0.034, ry: 0.036 },
      { c: [side * 0.148, 0.004, 0.62], rx: 0.029, ry: 0.031 },
      { c: [side * 0.152, 0.02, 0.44], rx: 0.021, ry: 0.024 },
      { c: [side * 0.15, 0.024, 0.4], rx: 0, ry: 0 },
    ])
    loft(out, side < 0 ? PART.legL : PART.legR, 6, [
      { c: [side * 0.048, 0, 0.48], rx: 0.05, ry: 0.056 },
      { c: [side * 0.05, 0.006, 0.26], rx: 0.038, ry: 0.044 },
      { c: [side * 0.05, 0, 0.05], rx: 0.03, ry: 0.034 },
      { c: [side * 0.052, 0.03, 0.03], rx: 0.036, ry: 0.07 },
      { c: [side * 0.052, 0.03, 0], rx: 0.036, ry: 0.07 },
    ])
  }
  loft(out, PART.skirt, 12, [
    { c: [0, 0, 0.56], rx: 0.095, ry: 0.07 },
    { c: [0, 0, 0.35], rx: 0.125, ry: 0.108 },
    { c: [0, 0, 0.05], rx: 0.165, ry: 0.15 },
  ])
  loft(out, PART.umbrella, 8, [
    { c: [0, 0.02, 1.16], rx: 0, ry: 0 },
    { c: [0, 0.02, 1.13], rx: 0.17, ry: 0.17 },
    { c: [0, 0.02, 1.03], rx: 0.33, ry: 0.33 },
  ])
  ball(out, PART.bag, [0, -0.1, 0.66], [0.075, 0.055, 0.12], 7, 4)
  return new Float32Array(out)
}

export const buildDog = () => {
  const out: number[] = []
  loft(
    out,
    PART.dogBody,
    10,
    [
      { c: [0, -0.4, 0.5], rx: 0, ry: 0 },
      { c: [0, -0.38, 0.5], rx: 0.09, ry: 0.1 },
      { c: [0, -0.22, 0.5], rx: 0.13, ry: 0.13 },
      { c: [0, 0.05, 0.5], rx: 0.13, ry: 0.13 },
      { c: [0, 0.26, 0.53], rx: 0.15, ry: 0.16 },
      { c: [0, 0.42, 0.66], rx: 0.09, ry: 0.1 },
      { c: [0, 0.5, 0.72], rx: 0, ry: 0 },
    ],
    'y',
  )
  ball(out, PART.dogHead, [0, 0.52, 0.76], [0.115, 0.13, 0.11], 9, 6)
  ball(out, PART.dogHead, [0, 0.67, 0.71], [0.055, 0.11, 0.055], 7, 5)
  ball(out, PART.dogEar, [0, 0.775, 0.72], [0.03, 0.022, 0.026], 6, 4)
  for (const side of [-1, 1]) {
    ball(
      out,
      PART.dogEar,
      [side * 0.115, 0.47, 0.79],
      [0.035, 0.07, 0.085],
      7,
      4,
    )
    for (const front of [-1, 1]) {
      const y = front > 0 ? 0.25 : -0.27
      loft(out, side * front > 0 ? PART.dogLegA : PART.dogLegB, 6, [
        { c: [side * 0.085, y, 0.5], rx: 0.055, ry: 0.07 },
        { c: [side * 0.09, y, 0.2], rx: 0.032, ry: 0.036 },
        { c: [side * 0.09, y + 0.02, 0], rx: 0.036, ry: 0.052 },
      ])
    }
  }
  loft(out, PART.dogTail, 6, [
    { c: [0, -0.36, 0.55], rx: 0.04, ry: 0.04 },
    { c: [0, -0.52, 0.7], rx: 0.034, ry: 0.034 },
    { c: [0, -0.6, 0.88], rx: 0.02, ry: 0.02 },
    { c: [0, -0.6, 0.92], rx: 0, ry: 0 },
  ])
  return new Float32Array(out)
}

type Ring = { c: Vec3; rx: number; ry: number }

const loft = (
  out: number[],
  part: number,
  sides: number,
  rings: Ring[],
  axis: 'z' | 'y' = 'z',
) => {
  const at = (r: Ring, k: number): Vec3 => {
    const a = (k / sides) * Math.PI * 2
    const u = Math.cos(a) * r.rx
    const v = Math.sin(a) * r.ry
    return axis === 'z'
      ? [r.c[0] + u, r.c[1] + v, r.c[2]]
      : [r.c[0] + u, r.c[1], r.c[2] + v]
  }
  const normal = (i: number, k: number): Vec3 => {
    const ring = rings[i]!
    const p = at(
      { ...ring, rx: Math.max(ring.rx, 0.01), ry: Math.max(ring.ry, 0.01) },
      k,
    )
    const a = rings[Math.max(0, i - 1)]!
    const b = rings[Math.min(rings.length - 1, i + 1)]!
    const h = axis === 'z' ? 2 : 1
    const slope = (a.rx - b.rx) / (b.c[h] - a.c[h] || 1e-3)
    const n: Vec3 = [
      (p[0] - ring.c[0]) / 1,
      (p[1] - ring.c[1]) / 1,
      (p[2] - ring.c[2]) / 1,
    ]
    const l = Math.hypot(...n) || 1
    n[0] /= l
    n[1] /= l
    n[2] /= l
    n[h] += slope
    return unit(n)
  }
  for (let i = 0; i < rings.length - 1; i++) {
    for (let k = 0; k < sides; k++) {
      const quad = [
        [i, k],
        [i, k + 1],
        [i + 1, k + 1],
        [i, k],
        [i + 1, k + 1],
        [i + 1, k],
      ] as const
      for (const [r, s] of quad)
        out.push(...at(rings[r]!, s), ...normal(r, s), part)
    }
  }
}

const ball = (
  out: number[],
  part: number,
  c: Vec3,
  r: Vec3,
  sides: number,
  stacks: number,
) => {
  const dir = (i: number, k: number): Vec3 => {
    const t = (i / stacks) * Math.PI
    const a = (k / sides) * Math.PI * 2
    return [Math.sin(t) * Math.cos(a), Math.sin(t) * Math.sin(a), Math.cos(t)]
  }
  for (let i = 0; i < stacks; i++) {
    for (let k = 0; k < sides; k++) {
      const quad = [
        [i, k],
        [i + 1, k],
        [i + 1, k + 1],
        [i, k],
        [i + 1, k + 1],
        [i, k + 1],
      ] as const
      for (const [a, b] of quad) {
        const d = dir(a, b)
        out.push(c[0] + d[0] * r[0], c[1] + d[1] * r[1], c[2] + d[2] * r[2])
        out.push(...unit([d[0] / r[0], d[1] / r[1], d[2] / r[2]]), part)
      }
    }
  }
}

const unit = (v: Vec3): Vec3 => {
  const l = Math.hypot(...v) || 1
  return [v[0] / l, v[1] / l, v[2] / l]
}
