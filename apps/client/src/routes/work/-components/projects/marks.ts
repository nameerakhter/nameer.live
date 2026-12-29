import { noise } from '../../../-components/story/math'

import { INK, picture, type Point, rule, stroke } from './pen'

type Side = readonly [Point, Point]

export const outline = (width: number, height: number, seed: number) =>
  picture(
    width,
    height,
    corners(width, height)
      .map((side, i) => stroke(side, 3.4, seed + i))
      .join(''),
  )

const corners = (width: number, height: number): Side[] => [
  [
    [1.5, 2],
    [width - 2, 1.5],
  ],
  [
    [width - 1.5, 1],
    [width - 2, height - 2],
  ],
  [
    [width - 1, height - 1.5],
    [2, height - 1.5],
  ],
  [
    [1.5, height - 1],
    [2, 1],
  ],
]

export const string = (width: number, height: number) => {
  const x = width * 0.8
  const y = height * 0.7
  const cords: Point[][] = [
    [
      [x, 0],
      [x - 2, y],
      [x + 1, height],
    ],
    [
      [0, y - 3],
      [x, y],
      [width, y + 2],
    ],
  ]
  const bow: Point[][] = [
    loop(x, y, -46, -30),
    loop(x, y, 46, -28),
    [
      [x, y],
      [x - 18, y + 20],
      [x - 30, y + 48],
    ],
    [
      [x, y],
      [x + 22, y + 16],
      [x + 28, y + 42],
    ],
  ]
  return picture(
    width,
    height,
    [...cords, ...bow]
      .map(
        (line, i) =>
          stroke(line, 9, i + 3) + stroke(line, 4.6, i + 3, '#fff3d6'),
      )
      .join('') +
      `<circle cx="${x}" cy="${y}" r="7.5" fill="#fff3d6" stroke="${INK}" stroke-width="2.6"/>`,
  )
}

export const riverLines = (width: number, height: number) => {
  const bank = (shift: number): Point[] =>
    Array.from({ length: 12 }, (_, i) => [
      width * (0.47 + 0.02 * i) + shift + Math.sin(i * 0.9) * 26,
      (height * i) / 11,
    ])
  const left = bank(0)
  const right = bank(46)
  const water = [...left, ...[...right].reverse()]
    .map((p) => p.join())
    .join(' ')
  const hills = [90, 124].map((shift) =>
    stroke(bank(shift), 1.6, shift, '#231545', 0.45),
  )
  const far = [-44, -84, -124].map((shift) =>
    stroke(bank(shift).slice(2), 1.6, shift + 300, '#231545', 0.45),
  )
  return picture(
    width,
    height,
    `<polygon points="${water}" fill="#35b3a4"/>${stroke(left, 2.6, 1)}${stroke(right, 2.6, 2)}${hills.join('')}${far.join('')}`,
  )
}

export const crossLines = (width: number, height: number) => {
  const middle: Side = [
    [width * 0.5, 0],
    [width * 0.5, height],
  ]
  const across: Side = [
    [0, height * 0.5],
    [width, height * 0.5],
  ]
  return picture(
    width,
    height,
    stroke(middle, 3, 11, '#4a5fc4') + stroke(across, 3, 12, '#4a5fc4'),
  )
}

export const formLines = (width: number, height: number) => {
  const right = width * 0.69
  return picture(
    width,
    height,
    [
      rule([right, 0], [right, height], 21, 2.4),
      rule([0, height * 0.23], [right, height * 0.23], 22, 2.4),
      rule([right, height * 0.76], [width, height * 0.76], 23, 2.4),
      ...[0, 1, 2, 3].map((i) =>
        rule(
          [right + 14 + i * 40, height * 0.82],
          [right + 14 + i * 40, height * 0.94],
          i + 24,
        ),
      ),
    ].join(''),
  )
}

export const cardLines = (width: number, height: number) =>
  picture(
    width,
    height,
    [0, 1, 2]
      .map((i) =>
        rule(
          [width * 0.62, height * (0.6 + i * 0.13)],
          [width * 0.94, height * (0.6 + i * 0.13)],
          i + 31,
        ),
      )
      .join(''),
  )

export const airStripes = (width: number, height: number) => {
  const stripe = (x: number, y: number, color: string) =>
    `<path d="M${x} ${y}h16l-9 13h-16Z" fill="${color}"/>`
  const colors = ['#fff3d6', '#4a5fc4']
  const across = Array.from({ length: Math.ceil(width / 25) + 1 }, (_, i) =>
    [0, height - 13].map((y) => stripe(i * 25, y, colors[i % 2])).join(''),
  )
  return picture(width, height, across.join(''))
}

export const wrapper = (width: number, height: number) => {
  const top = height * 0.32
  const bottom = height * 0.385
  return picture(
    width,
    height,
    `<rect x="0" y="${top}" width="${width}" height="${bottom - top}" fill="#fff3d6"/>${rule([0, top], [width, top], 51, 2.6)}${rule([0, bottom], [width, bottom], 52, 2.6)}`,
  )
}

export const perforation = (width: number, height: number) => {
  const dots = (count: number, at: (t: number) => Point) =>
    Array.from({ length: count }, (_, i) => {
      const [x, y] = at((i + 0.5) / count)
      return `<circle cx="${x}" cy="${y}" r="2.7" fill="${INK}" opacity=".6"/>`
    }).join('')
  return picture(
    width,
    height,
    dots(30, (t) => [width * 0.65, t * height]) +
      dots(26, (t) => [t * width * 0.65, height * 0.24]),
  )
}

const DYES = [
  '#efe7d6',
  '#a5c6ff',
  '#6b9bf2',
  '#3f6fdc',
  '#ffe48f',
  '#f8c033',
  '#dd8d10',
  '#ffb0c4',
  '#f0588a',
]
const MODELS = 19
const THREADS = 36

export const cloth = (width: number, height: number) => {
  const left = width * 0.07
  const top = height * 0.13
  const thread = (width - left * 2) / THREADS
  const row = (height * 0.29) / MODELS
  const right = width - left
  const bottom = top + row * MODELS
  const dyeAt = (n: number) => DYES[Math.floor((n * DYES.length) / THREADS)]
  const threads = Array.from({ length: THREADS }, (_, n) => {
    const x = left + n * thread
    const tail = (y: number, end: number) =>
      stroke(
        [
          [x + thread / 2, y],
          [x + thread / 2 + (noise(n, end) - 0.5) * 6, end],
        ],
        2.2,
        n,
      )
    return `<rect x="${x}" y="${top}" width="${thread + 0.4}" height="${bottom - top}" fill="${dyeAt(n)}"/>${tail(top, top - 8)}${tail(bottom, bottom + 9)}`
  })
  const wrongAnswers = Array.from({ length: MODELS * THREADS }, (_, i) => {
    const n = i % THREADS
    const model = Math.floor(i / THREADS)
    if (noise(n * 0.8, model * 1.7) < 0.76) return ''
    return `<rect x="${left + n * thread}" y="${top + model * row}" width="${thread}" height="${row}" fill="${DYES[(i * 7) % DYES.length]}"/>`
  })
  const rows = Array.from({ length: MODELS - 1 }, (_, i) => {
    const y = top + (i + 1) * row
    return stroke(
      [
        [left, y],
        [right, y],
      ],
      1.1,
      i + 61,
      INK,
      0.35,
    )
  })
  const edge: Side[] = [
    [
      [left, top],
      [right, top],
    ],
    [
      [right, top],
      [right, bottom],
    ],
    [
      [right, bottom],
      [left, bottom],
    ],
    [
      [left, bottom],
      [left, top],
    ],
  ]
  return picture(
    width,
    height,
    threads.join('') +
      wrongAnswers.join('') +
      rows.join('') +
      edge.map((side, i) => stroke(side, 2.8, i + 81)).join(''),
  )
}

export const declaration = (width: number, height: number) => {
  const x = (n: number) => (n / 320) * width
  const y = (n: number) => (n / 380) * height
  const line = (
    points: readonly (readonly [number, number])[],
    seed: number,
    weight = 2.4,
  ) =>
    stroke(
      points.map(([px, py]): Point => [x(px), y(py)]),
      weight,
      seed,
    )
  const box = (
    left: number,
    top: number,
    right: number,
    bottom: number,
    seed: number,
    weight?: number,
  ) =>
    [
      [
        [left, top],
        [right, top],
      ],
      [
        [right, top],
        [right, bottom],
      ],
      [
        [right, bottom],
        [left, bottom],
      ],
      [
        [left, bottom],
        [left, top],
      ],
    ]
      .map(([from, to], i) =>
        line(
          [
            [from[0], from[1]],
            [to[0], to[1]],
          ],
          seed + i,
          weight,
        ),
      )
      .join('')
  const bars = Array.from({ length: 26 }, (_, i) => {
    const wide = noise(i * 1.3, 17) > 0.5 ? 3.4 : 1.6
    return `<rect x="${x(20 + i * 4.6)}" y="${y(46)}" width="${x(wide)}" height="${y(24)}" fill="${INK}"/>`
  })
  const ticks = [0, 1, 2, 3].map((i) => {
    const top = 122 + i * 21
    const label = [44, 64, 52, 58][i]
    return (
      box(20, top, 33, top + 13, 100 + i * 4, 2) +
      line(
        [
          [42, top + 8],
          [42 + label, top + 7],
        ],
        120 + i,
        1.8,
      )
    )
  })
  const tick = line(
    [
      [22, 148],
      [27, 155],
      [39, 139],
    ],
    131,
    4,
  )
  const helm = `<path d="M${x(150)} ${y(190)}V${y(152)}Q${x(152)} ${y(122)} ${x(176)} ${y(120)}Q${x(200)} ${y(122)} ${x(202)} ${y(152)}V${y(190)}L${x(186)} ${y(196)}V${y(168)}H${x(166)}V${y(196)}Z" fill="#fff3d6" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M${x(157)} ${y(154)}H${x(195)}M${x(176)} ${y(121)}V${y(178)}" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>`
  const sword = `<g transform="rotate(34 ${x(256)} ${y(160)})"><path d="M${x(251)} ${y(172)}V${y(122)}L${x(256)} ${y(111)}L${x(261)} ${y(122)}V${y(172)}Z" fill="#fff3d6" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/><path d="M${x(240)} ${y(173)}H${x(272)}M${x(256)} ${y(174)}V${y(197)}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><circle cx="${x(256)}" cy="${y(202)}" r="${x(6)}" fill="#fff3d6" stroke="${INK}" stroke-width="2.8"/></g>`
  return picture(
    width,
    height,
    [
      box(9, 9, 311, 371, 90),
      line(
        [
          [9, 112],
          [311, 112],
        ],
        94,
      ),
      line(
        [
          [126, 112],
          [126, 212],
        ],
        95,
      ),
      line(
        [
          [9, 212],
          [311, 212],
        ],
        96,
      ),
      ...bars,
      ...ticks,
      tick,
      helm,
      sword,
    ].join(''),
  )
}

export const seal = () => {
  const edge = Array.from({ length: 40 }, (_, i): Point => {
    const angle = (i / 40) * Math.PI * 2
    const radius = 41 + noise(i * 0.7, 4) * 11
    return [55 + Math.cos(angle) * radius, 55 + Math.sin(angle) * radius]
  })
  const blob = edge.map((p) => p.join()).join(' ')
  return picture(
    110,
    110,
    `<polygon points="${blob}" fill="#b2476b"/><path d="M22 74Q50 104 92 76Q78 104 52 103Q30 98 22 74Z" fill="#7d3a75"/>${stroke([...edge, edge[0]], 3.2, 8)}<circle cx="55" cy="54" r="27" fill="none" stroke="${INK}" stroke-width="2.6"/><path d="M44 66V43L66 65V42" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`,
  )
}

export const postmark = (seed: number) => {
  const ring = (radius: number, n: number) =>
    stroke(
      Array.from({ length: 33 }, (_, i): Point => {
        const angle = (i / 32) * Math.PI * 2 + n
        return [62 + Math.cos(angle) * radius, 62 + Math.sin(angle) * radius]
      }),
      2.6,
      seed + n,
      INK,
      0.85,
    )
  const waves = [0, 1, 2, 3].map((n) =>
    stroke(
      Array.from(
        { length: 24 },
        (_, i): Point => [120 + i * 6.4, 36 + n * 17 + Math.sin(i * 0.75) * 5],
      ),
      2.6,
      seed + n + 9,
      INK,
      0.85,
    ),
  )
  return picture(272, 124, ring(56, 0) + ring(37, 1) + waves.join(''))
}

function loop(x: number, y: number, dx: number, dy: number): Point[] {
  return Array.from({ length: 13 }, (_, i) => {
    const t = (i / 12) * Math.PI
    const out = Math.sin(t)
    const swing = Math.sin(t * 2) * 13
    return [
      x + dx * out + (dy > 0 ? swing : -swing) * 0.4,
      y + dy * out + swing,
    ]
  })
}
