import * as THREE from 'three'

import { cue } from '../../../../../-components/sound/cues'
import { random, smooth } from '../../../../../-components/story/math'
import {
  COLOR,
  type Floor,
  ball,
  box,
  colour,
  pencil,
  place,
  sign,
  solid,
} from '../parts'

const shake = (x: number) =>
  Math.sin(x * 7) * 0.16 +
  Math.sin(x * 17 + 1) * 0.12 +
  (Math.abs((x * 0.83) % 1) < 0.16 ? 0.5 : 0.08)

const vibration: Floor = {
  board: 0xc9e6f7,
  add(group) {
    const balls = Array.from({ length: 9 }, (_, i) => {
      const mesh = solid([ball(0.27, [0, 0, 0], i ? COLOR.cream : COLOR.red)])
      if (i) pencil(mesh)
      group.add(mesh)
      return mesh
    })
    const ring = (radius: number, tubeSize: number) => ({
      geometry: new THREE.TorusGeometry(radius, tubeSize, 10, 48).translate(
        -3.1,
        1.45,
        -1,
      ),
      color: COLOR.cream,
    })
    const pieces = Array.from({ length: 5 }, (_, k) => {
      const wave = solid(
        [
          box([1.02, 0.08, 0.7], [0, 0.04, 0], COLOR.cream),
          ...Array.from({ length: 9 }, (_, i) => {
            const height = Math.abs(shake(k * 1.1 + i * 0.12)) * 1.7 + 0.1
            return box(
              [0.07, height, 0.26],
              [-0.42 + i * 0.105, height / 2 + 0.08, 0],
              COLOR.blue,
            )
          }),
        ],
        0,
      )
      group.add(wave)
      return wave
    })
    group.add(pencil(solid([ring(1.35, 0.17), ring(0.68, 0.15)])))
    let knocked = 0
    return (walked, m) => {
      balls.forEach((mesh, i) => {
        const a = (i / 9) * Math.PI * 2 - m.time * 1.2
        const hop = i ? 0 : Math.max(0, Math.sin(m.time * 23)) * 0.08
        mesh.position.set(
          -3.1 + Math.cos(a) * (1.02 + hop),
          1.45 + Math.sin(a) * (1.02 + hop),
          -1,
        )
      })
      const knock = Math.floor(m.time / 0.75)
      if (knock !== knocked && walked > 0 && walked < 1) cue('fault')
      knocked = knock
      const cut = smooth(0.35, 0.65, walked)
      pieces.forEach((wave, k) =>
        wave.position.set(
          -0.7 + k * (1.02 + cut * 0.16),
          0,
          -0.6 - cut * k * 0.12,
        ),
      )
    }
  },
}

const network: Floor = {
  board: 0xffe39a,
  add(group) {
    const sheets = [
      { count: 3, x: -3.9, size: 2, color: COLOR.orange },
      { count: 1, x: -2.75, size: 1.6, color: COLOR.yellow },
      { count: 4, x: -2.15, size: 1.5, color: COLOR.violet },
      { count: 1, x: -0.65, size: 1.15, color: COLOR.yellow },
      { count: 6, x: -0.05, size: 1.05, color: COLOR.teal },
      { count: 1, x: 2.15, size: 0.75, color: COLOR.yellow },
    ].flatMap(({ count, x, size, color }) =>
      Array.from({ length: count }, (_, i) => {
        const sheet = solid(
          [
            box([0.13, size, size * 1.05], [0, size / 2, 0], color),
            ...[0.3, 0.6].map((h) =>
              box([0.03, 0.07, size * 0.8], [0.08, size * h, 0], COLOR.cream),
            ),
          ],
          0.4,
        )
        sheet.position.set(x + i * 0.36, 0, -0.75)
        return sheet
      }),
    )
    const numbers = solid(
      Array.from({ length: 7 }, (_, i) =>
        box([0.22, 0.22, 0.22], [3, 0.14 + i * 0.27, -0.75], COLOR.red),
      ),
    )
    group.add(...sheets, numbers)
    return (walked) => {
      const front = -4.2 + walked * 8.6
      sheets.forEach((sheet) => {
        const near = 1 - smooth(0, 0.7, Math.abs(sheet.position.x - front))
        sheet.position.y = near * 0.4
      })
      numbers.scale.y = Math.max(0.05, smooth(0.8, 1, walked))
    }
  },
}

const deciding: Floor = {
  board: 0xb9ead2,
  add(group) {
    const rnd = random(5)
    const groups = [COLOR.violet, COLOR.orange, COLOR.yellow, COLOR.blue]
    const dots = groups.flatMap((shade, g) =>
      Array.from({ length: 9 }, () => {
        const dot = colour(solid([ball(0.16, [0, 0.2, 0], shade)], 0.2))
        return {
          dot,
          from: [-3.5 + rnd() * 7, 0.1 + rnd() * 1.6, -2.2 + rnd() * 2.6],
          to: [
            (g % 2 ? 1.9 : -1.9) + (rnd() - 0.5) * 1.8,
            0,
            (g < 2 ? -1.75 : -0.05) + (rnd() - 0.5) * 0.9,
          ],
        }
      }),
    )
    const walls = [
      solid([box([0.1, 1.15, 3.1], [0, 0.58, -0.9], COLOR.teal)]),
      solid([box([7.2, 1.15, 0.1], [0, 0.58, -0.9], COLOR.teal)]),
    ]
    group.add(...dots.map(({ dot }) => dot), ...walls)
    let split = false
    return (walked) => {
      const flat = smooth(0.1, 0.5, walked)
      const wall = smooth(0.55, 0.8, walked)
      if (wall > 0.5 && !split) cue('knock')
      split = wall > 0.5
      dots.forEach(({ dot, from, to }) =>
        dot.position.set(
          from[0] + (to[0] - from[0]) * flat,
          from[1] * (1 - flat),
          from[2] + (to[2] - from[2]) * flat,
        ),
      )
      walls.forEach((mesh) => {
        mesh.visible = wall > 0.02
        mesh.scale.y = Math.max(0.02, wall)
      })
    }
  },
}

const PEAKS = [4, 9, 14, 19]

const explorer: Floor = {
  board: 0xffc4c6,
  add(group) {
    const reader = solid([
      box([1.9, 0.9, 1.3], [-3.3, 0.45, -0.9], COLOR.violet),
      box([1.4, 0.06, 0.16], [-3.3, 0.92, -0.9], COLOR.ink),
    ])
    const file = new THREE.Group()
    file.add(
      solid([box([1.15, 1.4, 0.06], [0, 0.7, 0], COLOR.cream)], 0),
      place(sign('.mat', 0.9, 0.42, '#ffd94d'), [0, 0.85, 0.05]),
    )
    const base = solid([
      box([5.2, 0.08, 1.2], [1.6, 0.04, -0.9], COLOR.cream),
      ...PEAKS.map((i) =>
        box([0.03, 2.1, 0.03], [barAt(i), 1.05, -1.3], COLOR.ink),
      ),
    ])
    const bars = Array.from({ length: 23 }, (_, i) => {
      const peak = PEAKS.indexOf(i)
      const height = peak < 0 ? 0.16 + (i % 3) * 0.06 : 1.9 - peak * 0.36
      const bar = solid([
        box(
          [0.12, height, 0.5],
          [0, height / 2, 0],
          peak < 0 ? COLOR.blue : COLOR.red,
        ),
      ])
      bar.position.set(barAt(i), 0.08, -0.9)
      return bar
    })
    group.add(reader, file, base, ...bars)
    return (reached) => {
      file.position.set(-3.3, 1.5 - smooth(0, 0.35, reached) * 1.2, -0.9)
      bars.forEach((bar, i) => {
        const at = 0.35 + (i / bars.length) * 0.4
        bar.scale.y = Math.max(0.03, smooth(at, at + 0.2, reached))
      })
    }
  },
}

const barAt = (index: number) => -0.75 + index * 0.21

export const researchFloors = [vibration, network, deciding, explorer]
