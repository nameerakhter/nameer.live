import type { Pose } from './runner-figure'

export const RUN_FRAMES = 12
const D = Math.PI / 180

const HIP = [38, 12, -18, -34, -20, 18, 58, 60]
const KNEE = [12, 30, 22, 22, 88, 118, 82, 34]
const LIFT = [0, 0, 0.02, 0.09, 0, 0, 0.02, 0.09]

function loop(keys: readonly number[], t: number) {
  const f = (((t % 1) + 1) % 1) * keys.length
  const i = Math.floor(f)
  const u = f - i
  const n = keys.length
  const [a, b, c, d] = [
    keys[(i + n - 1) % n],
    keys[i],
    keys[(i + 1) % n],
    keys[(i + 2) % n],
  ]
  return (
    b +
    0.5 *
      u *
      (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)))
  )
}

export function runPose(t: number): Pose {
  const arm = Math.sin(t * Math.PI * 2 + 0.5)
  return {
    lift: Math.max(0, loop(LIFT, t)),
    lean: 0.24 + Math.sin(t * Math.PI * 4) * 0.03,
    twist: arm * 0.5,
    nod: -0.16,
    legs: [
      [loop(HIP, t) * D, loop(KNEE, t) * D],
      [loop(HIP, t + 0.5) * D, loop(KNEE, t + 0.5) * D],
    ],
    arms: [
      [(-arm * 26 + 8) * D, (62 + arm * 10) * D],
      [(arm * 52 - 8) * D, (82 + arm * 22) * D],
    ],
    staff: 1.02 + arm * 0.1,
  }
}

export const STAND: readonly Pose[] = [0, 1, 2, 3].map((i) => {
  const breath = Math.sin((i / 4) * Math.PI * 2)
  return {
    lift: 0,
    lean: 0.02 + breath * 0.012,
    twist: 0,
    nod: 0.03 + breath * 0.02,
    legs: [
      [16 * D, 6 * D],
      [-13 * D, 5 * D],
    ],
    arms: [
      [(34 + breath * 2) * D, 62 * D],
      [(-10 + breath * 2) * D, 24 * D],
    ],
    staff: 0.04,
  }
})

export const KNEEL: Pose = {
  lift: -0.0,
  lean: 0.42,
  twist: 0,
  nod: 0.2,
  legs: [
    [88 * D, 92 * D],
    [4 * D, 98 * D],
  ],
  arms: [
    [30 * D, 70 * D],
    [52 * D, 18 * D],
  ],
  staff: 0.1,
}

export const RING: readonly Pose[] = [150, 118].map((reach) => ({
  lift: 0,
  lean: 0.03 + (150 - reach) * 0.002,
  twist: 0.1,
  nod: -0.2,
  legs: [
    [16 * D, 6 * D],
    [-13 * D, 5 * D],
  ],
  arms: [
    [20 * D, 70 * D],
    [reach * D, 14 * D],
  ],
  staff: 0.05,
}))

export const GIVE: Pose = {
  lift: 0,
  lean: 0.05,
  twist: 0,
  nod: 0.06,
  legs: [
    [10 * D, 4 * D],
    [-9 * D, 3 * D],
  ],
  arms: [
    [6 * D, 88 * D],
    [48 * D, 44 * D],
  ],
  staff: 0.05,
  letter: true,
}
