import { type Vec, add, mix, random } from './math'
import { type Field, type Part, ball, blend, box, cone, egg } from './sdf'

function part(
  field: Field,
  points: readonly Vec[],
  pad: number,
  color: number,
  id: number,
  cell: number,
): Part {
  const min = [0, 1, 2].map(
    (i) => Math.min(...points.map((p) => p[i])) - pad,
  ) as unknown as Vec
  const max = [0, 1, 2].map(
    (i) => Math.max(...points.map((p) => p[i])) + pad,
  ) as unknown as Vec
  return { field, min, max, cell, color, id }
}

export const BOUGHS: readonly Vec[] = [
  [-9, 10.5, 1],
  [-5.5, 14, -2],
  [0, 16, -1],
  [5.5, 14.2, 1],
  [9.5, 10.2, -1],
  [4, 11, 4],
  [-4, 11, 4],
]

export function treeParts(): Part[] {
  const rnd = random(12)
  const crown: Vec = [0, 6.4, 0]
  const fields: Field[] = [
    cone([0, -0.5, 0], [-0.4, 3.4, 0], 2.1, 1.35),
    cone([-0.4, 3.4, 0], crown, 1.4, 1.5),
  ]
  const points: Vec[] = [crown]
  for (const tip of BOUGHS) {
    const knee = add(mix(crown, tip, 0.5), [0, tip[1] > 13 ? 0.2 : 1.1, 0])
    fields.push(cone(crown, knee, 0.95, 0.52), cone(knee, tip, 0.52, 0.24))
    points.push(knee, tip)
  }
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2 + rnd() * 0.3
    const reach = 3.4 + rnd() * 2.6
    const mid: Vec = [
      Math.cos(a) * reach * 0.5,
      0.75,
      Math.sin(a) * reach * 0.5,
    ]
    const end: Vec = [Math.cos(a) * reach, -0.3, Math.sin(a) * reach]
    fields.push(
      cone([Math.cos(a) * 0.9, 2.3, Math.sin(a) * 0.9], mid, 0.6, 0.42),
      cone(mid, end, 0.42, 0.16),
    )
    points.push(end)
  }
  const parts = [part(blend(0.7, ...fields), points, 1.2, 0x7a4a8c, 1, 0.21)]
  const hanging: Field[] = []
  const tips: Vec[] = []
  for (let i = 0; i < 15; i++) {
    const bough = BOUGHS[i % BOUGHS.length]
    const top = mix(crown, bough, 0.45 + rnd() * 0.5)
    const foot: Vec = [
      top[0] + rnd() - 0.5,
      i % 4 ? 2 + rnd() * 4 : -0.3,
      top[2] + rnd() - 0.5,
    ]
    hanging.push(cone(add(top, [0, 0.4, 0]), foot, 0.14, 0.075))
    tips.push(top, foot)
  }
  parts.push(part(blend(0.02, ...hanging), tips, 0.6, 0x9a5fa0, 2, 0.13))
  return parts
}

export function birdParts(t: number, folded = false): Part[] {
  const a = Math.sin(t * Math.PI * 2) * 0.95
  const parts = [
    part(
      blend(
        0.06,
        egg([0, 0, 0], [0.24, 0.115, 0.11], -0.1),
        ball([0.21, 0.075, 0], 0.095),
      ),
      [
        [-0.2, 0, 0],
        [0.25, 0.08, 0],
      ],
      0.18,
      0xffd94d,
      1,
      0.02,
    ),
    part(
      cone([-0.18, 0, 0], [-0.52, -0.03, 0], 0.065, 0.02),
      [
        [-0.18, 0, 0],
        [-0.52, -0.03, 0],
      ],
      0.1,
      0xff8a2b,
      2,
      0.017,
    ),
    part(
      cone([0.29, 0.075, 0], [0.36, 0.03, 0], 0.045, 0.012),
      [
        [0.29, 0.075, 0],
        [0.36, 0.03, 0],
      ],
      0.07,
      0xe8372c,
      3,
      0.012,
    ),
    part(
      egg([0.245, 0.1, 0.075], [0.018, 0.018, 0.018]),
      [[0.245, 0.1, 0.075]],
      0.03,
      0x231545,
      4,
      0.007,
    ),
  ]
  for (const s of [1, -1]) {
    const wrist: Vec = folded
      ? [-0.02, 0.05, s * 0.1]
      : [0.05, 0.05 + Math.sin(a) * 0.24, s * (0.06 + Math.cos(a) * 0.24)]
    const tip: Vec = folded
      ? [-0.32, 0, s * 0.06]
      : [
          -0.16,
          0.05 + Math.sin(a * 1.25) * 0.52,
          s * (0.06 + Math.cos(a * 1.2) * 0.5),
        ]
    parts.push(
      part(
        blend(
          0.05,
          cone([0.04, 0.05, s * 0.05], wrist, 0.05, 0.042),
          cone([-0.09, 0.04, s * 0.05], wrist, 0.045, 0.04),
          cone(wrist, tip, 0.045, 0.018),
          cone([-0.09, 0.04, s * 0.08], tip, 0.04, 0.016),
        ),
        [[-0.1, 0, 0], wrist, tip],
        0.1,
        0xffb51f,
        5 + (s + 1) / 2,
        0.02,
      ),
    )
  }
  return parts
}

const HILL = 0x2f9d86
const HILL_DARK = 0x24877c

export function giantParts(): Part[] {
  const body = blend(
    1.6,
    egg([0, 4.6, -1.2], [5.2, 5.6, 4.3]),
    egg([0, 9.4, -1.5], [4.5, 3.1, 3.3]),
  )
  const parts = [
    part(
      body,
      [
        [-5, 0, -4],
        [5, 12, 3],
      ],
      1.4,
      HILL,
      1,
      0.24,
    ),
  ]
  for (const s of [1, -1]) {
    const knee: Vec = [s * 4.6, 2.2, 4.2]
    const foot: Vec = [s * 4.4, 0.9, 9.2]
    parts.push(
      part(
        blend(
          0.9,
          cone([s * 2.8, 1.9, 0], knee, 2.1, 1.75),
          cone(knee, foot, 1.75, 1.15),
          egg(add(foot, [0, 0.6, 0.4]), [1.35, 1.85, 0.95]),
        ),
        [[s * 2.8, 2, 0], knee, foot],
        2.7,
        s > 0 ? HILL_DARK : HILL,
        2 + (s + 1) / 2,
        0.22,
      ),
    )
    const shoulder: Vec = [s * 4.2, 9.6, -1.2]
    const elbow: Vec = [s * 5.7, 5.6, 1.6]
    const hand: Vec = [s * 2.9, 5.15, 5.1]
    parts.push(
      part(
        blend(
          0.6,
          cone(shoulder, elbow, 1.55, 1.2),
          cone(elbow, hand, 1.2, 0.85),
        ),
        [shoulder, elbow, hand],
        1.9,
        HILL,
        4 + (s + 1) / 2,
        0.2,
      ),
    )
    const fingers = [0, 1, 2, 3].map((i) =>
      cone(
        add(hand, [-s * 0.2, -0.35, i * 0.42 - 0.3]),
        add(hand, [-s * 1.25, -0.2, i * 0.42 - 0.2]),
        0.33,
        0.27,
      ),
    )
    parts.push(
      part(
        blend(
          0.18,
          ball(hand, 0.98),
          cone(hand, add(hand, [-s * 0.85, 0.75, -0.2]), 0.4, 0.3),
          ...fingers,
        ),
        [hand, add(hand, [-s * 1.3, 0, 1.2])],
        1.1,
        HILL_DARK,
        6 + (s + 1) / 2,
        0.14,
      ),
    )
  }
  for (const s of [1, -1]) {
    parts.push(
      part(
        box([s * 1.62, 5.55, 5.3], [1.72, 0.16, 1.45], 0.08, s * 0.2),
        [[s * 1.62, 5.55, 5.3]],
        2.1,
        0xc4304a,
        8 + (s + 1) / 2,
        0.1,
      ),
    )
    parts.push(
      part(
        box([s * 1.55, 5.83, 5.3], [1.55, 0.2, 1.33], 0.12, s * 0.2),
        [[s * 1.55, 5.83, 5.3]],
        1.9,
        0xfff3d6,
        10 + (s + 1) / 2,
        0.09,
      ),
    )
  }
  return parts
}

export function giantHead(): Part[] {
  const parts = [
    part(
      blend(
        0.9,
        egg([0, 0, 0], [2.95, 2.5, 2.55]),
        egg([0, -1.25, 0.7], [2.5, 1.3, 2.0]),
      ),
      [[0, 0, 0]],
      3.2,
      HILL,
      1,
      0.16,
    ),
    part(
      blend(
        0.5,
        cone([0, 0.35, 2.3], [0, -0.75, 3.15], 0.42, 0.78),
        ball([0.45, -0.85, 2.85], 0.45),
        ball([-0.45, -0.85, 2.85], 0.45),
      ),
      [[0, -0.2, 2.8]],
      1.7,
      HILL_DARK,
      2,
      0.1,
    ),
    part(
      blend(
        0.8,
        egg([0, 1.75, -0.35], [2.75, 1.45, 2.4]),
        ball([1.7, 1.25, 1.0], 0.75),
        ball([0.5, 1.65, 1.75], 0.75),
        ball([-0.9, 1.4, 1.65], 0.8),
        ball([-2.1, 1.0, 0.7], 0.75),
        cone([0.2, 2.6, -0.3], [-0.5, 4.0, -0.6], 1.2, 0.15),
      ),
      [[0, 2, 0]],
      3.3,
      0xfffaf0,
      3,
      0.14,
    ),
    part(
      blend(
        0.25,
        cone([-0.95, -2.0, 2.25], [0, -2.18, 2.6], 0.13, 0.17),
        cone([0, -2.18, 2.6], [0.95, -2.0, 2.25], 0.17, 0.13),
      ),
      [[0, -2.1, 2.4]],
      1.3,
      0x1c5f63,
      4,
      0.08,
    ),
  ]
  for (const s of [1, -1]) {
    parts.push(
      part(
        egg([s * 2.95, -0.3, 0], [0.5, 0.85, 0.65]),
        [[s * 2.95, -0.3, 0]],
        1,
        HILL_DARK,
        5 + (s + 1) / 2,
        0.1,
      ),
    )
    parts.push(
      part(
        blend(
          0.3,
          cone([s * 0.75, 0.62, 2.35], [s * 1.75, 0.5, 1.95], 0.24, 0.17),
        ),
        [[s * 1.2, 0.6, 2.2]],
        0.9,
        0xfffaf0,
        7 + (s + 1) / 2,
        0.08,
      ),
    )
  }
  return parts
}

export function cowParts(): Part[] {
  const parts = [
    part(
      blend(
        0.25,
        egg([0, 1.0, 0], [0.72, 0.36, 0.31]),
        ball([0.5, 1.15, 0], 0.32),
        ball([-0.55, 1.06, 0], 0.32),
        ball([0.36, 1.4, 0], 0.17),
        cone([0.6, 1.2, 0], [1.0, 1.32, 0.05], 0.23, 0.16),
      ),
      [
        [-0.7, 1, 0],
        [1, 1.4, 0],
      ],
      0.42,
      0xfff3e0,
      1,
      0.032,
    ),
    part(
      blend(
        0.08,
        egg([1.08, 1.32, 0.05], [0.19, 0.17, 0.15]),
        cone([1.12, 1.28, 0.05], [1.33, 1.12, 0.05], 0.13, 0.095),
      ),
      [
        [1.08, 1.3, 0.05],
        [1.33, 1.12, 0.05],
      ],
      0.24,
      0xf6dcc4,
      2,
      0.022,
    ),
    part(
      cone([-0.84, 1.15, 0], [-0.95, 0.5, 0.04], 0.04, 0.035),
      [
        [-0.84, 1.15, 0],
        [-0.95, 0.5, 0],
      ],
      0.09,
      0xf6dcc4,
      3,
      0.022,
    ),
    part(
      ball([-0.96, 0.44, 0.04], 0.075),
      [[-0.96, 0.44, 0.04]],
      0.1,
      0x231545,
      4,
      0.02,
    ),
  ]
  for (const s of [1, -1]) {
    parts.push(
      part(
        cone(
          [1.0, 1.46, 0.05 + s * 0.09],
          [1.03, 1.68, 0.05 + s * 0.17],
          0.045,
          0.012,
        ),
        [
          [1, 1.46, 0.05 + s * 0.1],
          [1.03, 1.68, 0.05 + s * 0.18],
        ],
        0.08,
        0xe8372c,
        5 + s,
        0.018,
      ),
    )
    parts.push(
      part(
        egg([0.96, 1.34, 0.05 + s * 0.23], [0.06, 0.05, 0.13]),
        [[0.96, 1.34, 0.05 + s * 0.23]],
        0.16,
        0xe9b9a0,
        7 + s,
        0.02,
      ),
    )
    parts.push(
      part(
        ball([1.17, 1.36, 0.05 + s * 0.125], 0.025),
        [[1.17, 1.36, 0.05 + s * 0.125]],
        0.04,
        0x231545,
        9 + s,
        0.01,
      ),
    )
  }
  for (const [i, x] of [0.48, -0.55].entries())
    for (const s of [1, -1]) {
      const knee: Vec = [x + 0.02, 0.5, s * 0.17]
      const foot: Vec = [x + (s > 0 ? 0.05 : -0.06), 0.07, s * 0.17]
      parts.push(
        part(
          blend(
            0.06,
            cone([x, 0.95, s * 0.16], knee, 0.14, 0.075),
            cone(knee, foot, 0.068, 0.062),
          ),
          [[x, 0.95, s * 0.16], foot],
          0.17,
          s > 0 ? 0xfff3e0 : 0xe2cfd8,
          11 + i * 2 + (s + 1) / 2,
          0.026,
        ),
      )
    }
  return parts
}
