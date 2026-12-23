import { type Vec, add } from './math'
import { type Field, type Part, ball, blend, cone, egg } from './sdf'

export type DogPose = 'run' | 'sit' | 'curl'
export const DOG_FRAMES = 8

const COAT = 0xf2a65a
const PALE = 0xfff0d8
const DARK = 0x3a2138

export function dogParts(pose: DogPose, t: number): Part[] {
  const wave = Math.sin(t * Math.PI * 2)
  const parts: Part[] = []
  const push = (
    field: Field,
    points: readonly Vec[],
    pad: number,
    color: number,
    id: number,
    cell = 0.0125,
  ) => {
    const min = [0, 1, 2].map(
      (i) => Math.min(...points.map((p) => p[i])) - pad,
    ) as unknown as Vec
    const max = [0, 1, 2].map(
      (i) => Math.max(...points.map((p) => p[i])) + pad,
    ) as unknown as Vec
    parts.push({ field, min, max, cell, color, id })
  }
  const run = pose === 'run'
  const sit = pose === 'sit'
  const lift = run ? 0.05 + Math.abs(Math.cos(t * Math.PI * 2)) * 0.06 : 0
  const hip: Vec = run
    ? [-0.23, 0.36 + lift - wave * 0.03, 0]
    : sit
      ? [-0.16, 0.15, 0]
      : [-0.2, 0.12, 0]
  const chest: Vec = run
    ? [0.2, 0.38 + lift + wave * 0.04, 0]
    : sit
      ? [0.05, 0.4, 0]
      : [0.18, 0.12, 0]
  const head: Vec = run
    ? add(chest, [0.25, 0.17 + wave * 0.02, 0])
    : sit
      ? add(chest, [0.12, 0.24, 0])
      : [0.4, 0.13, 0.06]
  push(
    blend(
      0.09,
      cone(hip, chest, 0.105, 0.13),
      cone(chest, head, 0.085, 0.07),
      ball(hip, sit ? 0.14 : 0.11),
    ),
    [hip, chest, head],
    0.17,
    COAT,
    1,
  )
  const down = pose === 'curl' ? -0.02 : 0
  const nose = add(head, [0.2, -0.045 + down, 0])
  push(
    blend(
      0.05,
      egg(head, [0.105, 0.09, 0.085]),
      cone(add(head, [0.06, -0.02, 0]), nose, 0.062, 0.036),
    ),
    [head, nose],
    0.12,
    COAT,
    2,
    0.01,
  )
  push(
    blend(
      0.03,
      cone(
        add(head, [0.08, -0.055 + down, 0]),
        add(nose, [-0.005, -0.022, 0]),
        0.045,
        0.027,
      ),
    ),
    [head, nose],
    0.09,
    PALE,
    3,
    0.01,
  )
  push(
    egg(add(nose, [0.03, 0.012, 0]), [0.02, 0.018, 0.02]),
    [add(nose, [0.03, 0.012, 0])],
    0.04,
    DARK,
    4,
    0.007,
  )
  for (const s of [1, -1]) {
    const eye = add(head, [0.082, 0.024, s * 0.05])
    push(
      egg(eye, pose === 'curl' ? [0.016, 0.004, 0.012] : [0.012, 0.016, 0.011]),
      [eye],
      0.03,
      DARK,
      5,
      0.006,
    )
    const ear = add(head, [-0.03, 0.075, s * 0.06])
    const tip = add(
      ear,
      run ? [-0.11, 0.05 + wave * 0.03, s * 0.03] : [0.02, 0.1, s * 0.035],
    )
    push(
      cone(ear, tip, 0.036, 0.012),
      [ear, tip],
      0.06,
      DARK,
      6 + (s + 1) / 2,
      0.009,
    )
  }
  const legs: [Vec, number, number][] = [
    [add(chest, [0.02, -0.04, 0.07]), 0.0, 1],
    [add(chest, [0.02, -0.04, -0.07]), 0.12, 1],
    [add(hip, [-0.02, -0.02, 0.07]), 0.5, -1],
    [add(hip, [-0.02, -0.02, -0.07]), 0.62, -1],
  ]
  legs.forEach(([top, phase, way], i) => {
    let knee: Vec
    let foot: Vec
    if (run) {
      const a = Math.sin((t + phase) * Math.PI * 2) * 0.95 + 0.08
      const fold = Math.max(0, Math.cos((t + phase) * Math.PI * 2)) * 1.3
      knee = [top[0] + Math.sin(a) * 0.18, top[1] - Math.cos(a) * 0.18, top[2]]
      const b = a - fold * way
      foot = [
        knee[0] + Math.sin(b) * 0.17,
        Math.max(0.03, knee[1] - Math.cos(b) * 0.17),
        top[2],
      ]
    } else if (sit) {
      knee = i < 2 ? [0.1, 0.2, top[2]] : [0.02, 0.15, top[2] * 1.7]
      foot = i < 2 ? [0.1, 0.035, top[2]] : [0.07, 0.035, top[2] * 1.7]
    } else {
      knee = i < 2 ? [0.3, 0.05, top[2] * 1.3] : [-0.1, 0.08, top[2] * 1.9]
      foot = i < 2 ? [0.42, 0.035, top[2] * 0.9] : [0.04, 0.035, top[2] * 1.9]
    }
    push(
      blend(
        0.03,
        cone(top, knee, i < 2 ? 0.055 : 0.072, 0.036),
        cone(knee, foot, 0.034, 0.026),
        egg(add(foot, [0.022, -0.006, 0]), [0.045, 0.026, 0.032]),
      ),
      [top, knee, foot],
      0.1,
      i % 2 ? 0xd98a45 : COAT,
      8 + i,
      0.011,
    )
  })
  const tailEnd: Vec = run
    ? add(hip, [-0.27, 0.2 + wave * 0.07, 0])
    : sit
      ? [-0.4, 0.13 + wave * 0.06, 0.06 * wave]
      : [-0.1, 0.06, 0.22]
  const tailMid: Vec = run
    ? add(hip, [-0.21, 0.07, 0])
    : sit
      ? [-0.33, 0.06, 0]
      : [-0.33, 0.07, 0.12]
  push(
    blend(
      0.04,
      cone(add(hip, [-0.06, 0.02, 0]), tailMid, 0.042, 0.038),
      cone(tailMid, tailEnd, 0.04, 0.02),
    ),
    [hip, tailMid, tailEnd],
    0.08,
    COAT,
    13,
    0.011,
  )
  push(ball(tailEnd, 0.034), [tailEnd], 0.05, PALE, 14, 0.01)
  return parts
}
