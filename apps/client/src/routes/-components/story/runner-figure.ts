import { type Vec, add, lerp, mix } from './math'
import { type Field, type Part, ball, blend, box, cone, egg, ring } from './sdf'

export type Pose = {
  lift: number
  lean: number
  twist: number
  nod: number
  legs: readonly [readonly [number, number], readonly [number, number]]
  arms: readonly [readonly [number, number], readonly [number, number]]
  staff: number
  letter?: boolean
}

export const HUES = {
  skin: 0xb8704a,
  tunic: 0xfff0cf,
  legs: 0x2d3f8f,
  sash: 0xe8372c,
  vest: 0x3d4fb0,
  turban: 0xffb51f,
  shoe: 0x8c1d3f,
  bag: 0x1f8f86,
  wood: 0x6b3b2a,
  brass: 0xffd34d,
  dark: 0x241a35,
  paper: 0xffffff,
}

const THIGH = 0.5
const SHIN = 0.5
const UPPER = 0.29
const FORE = 0.28

const swing = (from: Vec, angle: number, length: number, z = 0): Vec => [
  from[0] + Math.sin(angle) * length,
  from[1] - Math.cos(angle) * length,
  from[2] + z,
]

export function runnerParts(
  pose: Pose,
  cell = 0.015,
): { parts: Part[]; neck: Vec; hand: Vec } {
  const ankles = pose.legs.map(([hip, knee]) => {
    const k = swing([0, 0, 0], hip, THIGH)
    return swing(k, hip - knee, SHIN)
  })
  const lowest = Math.min(ankles[0][1], ankles[1][1])
  const pelvis: Vec = [0, -lowest + 0.085 + pose.lift, 0]
  const up: Vec = [Math.sin(pose.lean), Math.cos(pose.lean), 0]
  const along = (t: number, side = 0, front = 0): Vec => [
    pelvis[0] + up[0] * t + up[1] * front,
    pelvis[1] + up[1] * t - up[0] * front,
    side,
  ]
  const chest = along(0.42)
  const neck = along(0.585, 0, 0.02)
  const head = add(neck, [
    Math.sin(pose.lean + pose.nod) * 0.15 + 0.035,
    Math.cos(pose.lean + pose.nod) * 0.15,
    0,
  ])
  const parts: Part[] = []
  const push = (
    field: Field,
    points: readonly Vec[],
    pad: number,
    color: number,
    id: number,
    c = cell,
  ) => {
    const min: Vec = [0, 1, 2].map(
      (i) => Math.min(...points.map((p) => p[i])) - pad,
    ) as unknown as Vec
    const max: Vec = [0, 1, 2].map(
      (i) => Math.max(...points.map((p) => p[i])) + pad,
    ) as unknown as Vec
    parts.push({ field, min, max, cell: c, color, id })
  }

  const legs = pose.legs.map(([hip, knee], i) => {
    const z = i ? -0.085 : 0.085
    const top: Vec = [pelvis[0], pelvis[1], z]
    const mid = swing(top, hip, THIGH)
    const end = swing(mid, hip - knee, SHIN)
    const calf = mix(mid, end, 0.32)
    push(
      blend(
        0.05,
        cone(top, mid, 0.105, 0.068),
        cone(mid, end, 0.064, 0.04),
        ball(add(calf, [-0.018, 0, 0]), 0.058),
      ),
      [top, mid, end],
      0.13,
      HUES.legs,
      1 + i,
    )
    const toe = hip - knee * 0.72 + 0.16
    const fx = Math.cos(toe)
    const fy = Math.sin(toe)
    const tip: Vec = [end[0] + fx * 0.17, end[1] + fy * 0.17 - 0.028, z]
    push(
      blend(
        0.03,
        cone(add(end, [-fx * 0.03, -0.03 - fy * 0.03, 0]), tip, 0.045, 0.03),
        cone(tip, add(tip, [fx * 0.05, fy * 0.05 + 0.06, 0]), 0.027, 0.011),
        ball(end, 0.043),
      ),
      [end, tip],
      0.09,
      HUES.shoe,
      3 + i,
      cell * 0.75,
    )
    return { top, mid }
  })

  const hem = legs.map(({ top, mid }) => {
    const h = mix(top, mid, 0.62)
    return cone(add(top, [0, 0.05, 0]), h, 0.11, 0.15)
  })
  const shoulders = [along(0.5, 0.17), along(0.5, -0.17)]
  push(
    blend(
      0.07,
      blend(0.13, cone(along(0.04), chest, 0.112, 0.135), ...hem),
      cone(shoulders[0], shoulders[1], 0.07, 0.07),
    ),
    [legs[0].mid, legs[1].mid, legs[0].top, chest, shoulders[0], shoulders[1]],
    0.22,
    HUES.tunic,
    5,
  )
  push(
    blend(
      0.06,
      cone(along(0.24), chest, 0.128, 0.145),
      cone(
        mix(shoulders[0], shoulders[1], 0.12),
        mix(shoulders[1], shoulders[0], 0.12),
        0.083,
        0.083,
      ),
    ),
    [along(0.2), chest, shoulders[0], shoulders[1]],
    0.18,
    HUES.vest,
    25,
  )
  const waist = along(0.14)
  push(
    blend(
      0.02,
      ring(waist, up, 0.118, 0.04),
      ring(along(0.185), [up[0] + 0.12, up[1], 0.12], 0.12, 0.036),
    ),
    [waist],
    0.21,
    HUES.sash,
    6,
    cell * 0.85,
  )

  let staffHand: Vec = [0, 0, 0]
  let freeHand: Vec = [0, 0, 0]
  pose.arms.forEach(([angle, bend], i) => {
    const side = i ? -1 : 1
    const top = add(shoulders[i], [
      Math.sin(pose.twist) * side * 0.06,
      0,
      side * 0.015,
    ])
    const elbow = swing(top, angle, UPPER, side * 0.07)
    const hand = swing(elbow, angle + bend, FORE, -side * 0.05)
    push(cone(top, elbow, 0.066, 0.057), [top, elbow], 0.09, HUES.tunic, 7 + i)
    push(
      blend(0.02, cone(elbow, hand, 0.04, 0.028), ball(hand, 0.042)),
      [elbow, hand],
      0.07,
      HUES.skin,
      9 + i,
      cell * 0.8,
    )
    if (i) freeHand = hand
    else staffHand = hand
  })

  if (pose.letter) {
    const sheet = add(freeHand, [0.08, 0.09, 0])
    push(
      box(sheet, [0.02, 0.13, 0.19], 0.006),
      [sheet],
      0.23,
      HUES.paper,
      26,
      0.011,
    )
    push(
      ball(add(sheet, [0.02, 0, 0]), 0.036),
      [add(sheet, [0.02, 0, 0])],
      0.06,
      HUES.sash,
      27,
      0.009,
    )
  }
  const c = Math.cos(pose.staff)
  const s = Math.sin(pose.staff)
  const at = (t: number): Vec => [
    staffHand[0] + s * t,
    staffHand[1] + c * t,
    staffHand[2] + 0.02,
  ]
  push(
    cone(at(-0.95), at(0.92), 0.014, 0.016),
    [at(-0.95), at(0.92)],
    0.04,
    HUES.wood,
    12,
    0.011,
  )
  push(
    blend(0.01, ball(at(0.94), 0.034), cone(at(0.94), at(1.1), 0.026, 0.004)),
    [at(0.94), at(1.1)],
    0.05,
    HUES.brass,
    13,
    0.01,
  )
  const bell = at(0.8)
  push(
    blend(
      0.004,
      ball(add(bell, [0.045, -0.05, 0.02]), 0.03),
      ball(add(bell, [-0.045, -0.055, 0]), 0.03),
      ball(add(bell, [0.005, -0.07, 0.045]), 0.03),
    ),
    [bell],
    0.14,
    HUES.brass,
    14,
    0.01,
  )

  const tilt = -(pose.lean + pose.nod) * 0.7
  const hp = (x: number, y: number, z = 0): Vec => {
    const cs = Math.cos(tilt)
    const sn = Math.sin(tilt)
    return [head[0] + x * cs - y * sn, head[1] + x * sn + y * cs, z]
  }
  push(
    blend(
      0.03,
      cone(along(0.54), head, 0.05, 0.05),
      egg(head, [0.1, 0.122, 0.088], tilt),
      cone(hp(0.045, -0.065), hp(0.07, -0.085), 0.045, 0.025),
      cone(hp(0.08, 0.022), hp(0.128, -0.022), 0.012, 0.021),
    ),
    [along(0.5), head],
    0.17,
    HUES.skin,
    15,
    cell * 0.72,
  )
  push(
    cone(hp(0.082, -0.048, -0.04), hp(0.082, -0.048, 0.04), 0.017, 0.017),
    [head],
    0.12,
    HUES.dark,
    16,
    0.009,
  )
  for (const z of [0.046, -0.046]) {
    push(
      egg(hp(0.078, 0.022, z), [0.012, 0.017, 0.011]),
      [hp(0.078, 0.022, z)],
      0.03,
      HUES.dark,
      17,
      0.006,
    )
    push(
      cone(hp(0.088, 0.052, z * 0.6), hp(0.07, 0.056, z * 1.45), 0.007, 0.007),
      [hp(0.08, 0.054, z)],
      0.045,
      HUES.dark,
      18,
      0.006,
    )
  }
  const wrap = (
    y: number,
    tx: number,
    tz: number,
    radius: number,
    r: number,
  ) => {
    const a: Vec = [Math.sin(tx - tilt), Math.cos(tx - tilt), tz]
    return ring(hp(-0.018, y), a, radius, r)
  }
  push(
    blend(
      0.01,
      wrap(0.078, 0.12, 0.42, 0.098, 0.05),
      wrap(0.098, 0.05, -0.45, 0.094, 0.052),
      wrap(0.148, -0.25, 0.3, 0.07, 0.052),
      wrap(0.165, 0.1, -0.35, 0.052, 0.05),
      egg(hp(-0.03, 0.14), [0.1, 0.09, 0.1], tilt),
    ),
    [hp(-0.018, 0.12)],
    0.25,
    HUES.turban,
    19,
    cell * 0.8,
  )
  push(
    blend(
      0.02,
      cone(hp(-0.1, 0.08, 0.03), hp(-0.19, -0.03, 0.05), 0.028, 0.034),
      cone(hp(-0.19, -0.03, 0.05), hp(-0.2, -0.16, 0.05), 0.034, 0.014),
    ),
    [hp(-0.1, 0.08, 0.03), hp(-0.2, -0.16, 0.05)],
    0.06,
    0xf28c1c,
    24,
    0.011,
  )

  const bag = along(0.02, 0.2, -0.11)
  const swingBag = lerp(-0.25, 0.1, pose.lift * 5) - pose.lean * 0.3
  push(
    box(bag, [0.155, 0.12, 0.055], 0.035, swingBag),
    [bag],
    0.21,
    HUES.bag,
    20,
  )
  push(
    box(add(bag, [0, 0.045, 0.028]), [0.16, 0.07, 0.045], 0.03, swingBag),
    [bag],
    0.21,
    0x2aa79c,
    21,
  )
  push(
    box(
      add(bag, [0.035, 0.115, -0.005]),
      [0.095, 0.07, 0.01],
      0.005,
      swingBag - 0.18,
    ),
    [add(bag, [0.03, 0.12, 0])],
    0.13,
    HUES.paper,
    22,
    0.0095,
  )
  const strapMid = along(0.3, 0.02)
  push(
    ring(strapMid, [up[0] * 0.75, up[1] * 0.75, 0.75], 0.2, 0.02),
    [strapMid],
    0.24,
    HUES.bag,
    23,
    0.012,
  )
  return { parts, neck: along(0.55, 0, -0.04), hand: staffHand }
}
