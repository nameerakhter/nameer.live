import { noise } from '../../../-components/story/math'

import { INK, picture, type Point, stroke } from './pen'

export const twine = () => {
  const wraps = Array.from({ length: 9 }, (_, i) => {
    const lean = i < 5 ? 0.5 : -0.7
    const offset = (i < 5 ? i - 2 : i - 6.5) * 19
    return stroke(
      Array.from({ length: 15 }, (_, k): Point => {
        const t = (k / 14) * 2 - 1
        const reach = Math.sqrt(Math.max(0, 66 ** 2 - offset ** 2))
        const x = t * reach
        const y = offset + (1 - t * t) * 13
        return [
          90 + x * Math.cos(lean) - y * Math.sin(lean),
          84 + x * Math.sin(lean) + y * Math.cos(lean),
        ]
      }),
      2.8,
      i + 60,
    )
  })
  const rim = Array.from({ length: 41 }, (_, i): Point => {
    const angle = (i / 40) * Math.PI * 2
    return [90 + Math.cos(angle) * 68, 84 + Math.sin(angle) * 67]
  })
  const loose = Array.from(
    { length: 26 },
    (_, i): Point => [140 + i * 7, 128 + Math.sin(i * 0.42) * 19 + i * 0.6],
  )
  return picture(
    330,
    190,
    `<ellipse cx="100" cy="96" rx="68" ry="67" fill="${INK}" opacity=".45"/>${stroke(loose, 9, 80)}${stroke(loose, 4.4, 80, '#fff3d6')}<circle cx="90" cy="84" r="68" fill="#fff3d6"/>${wraps.join('')}${stroke(rim, 3.6, 71)}`,
  )
}

export const table = () => {
  const boards = Array.from({ length: 7 }, (_, i) => {
    const y = i * 160
    const seam = stroke(
      Array.from(
        { length: 30 },
        (_, k): Point => [k * 55.2, y + noise(k, i) * 5],
      ),
      3.2,
      i + 40,
    )
    const grain = Array.from({ length: 11 }, (_, k) => {
      const x = noise(k * 7.1, i * 3.3) * 1500
      const top = y + 24 + noise(i * 5.7, k * 9.1) * 112
      const length = 50 + noise(k, i + 60) * 190
      return stroke(
        [
          [x, top],
          [x + length / 2, top + 4],
          [x + length, top + 1],
        ],
        1.8,
        k + i * 20,
        INK,
        0.5,
      )
    })
    const end = noise(i * 3.7, 80) * 1200 + 200
    const joint = stroke(
      [
        [end, y + 4],
        [end + 3, y + 158],
      ],
      2.6,
      i + 70,
    )
    return seam + grain.join('') + joint
  })
  return picture(1600, 1120, boards.join(''))
}
