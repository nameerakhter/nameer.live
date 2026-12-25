import * as THREE from 'three'

import { cue } from '../../../../../-components/sound/cues'
import { smooth } from '../../../../../-components/story/math'
import {
  COLOR,
  type Floor,
  box,
  drum,
  letter,
  paint,
  pencil,
  place,
  sign,
  solid,
  tube,
} from '../parts'

const DOORS = [COLOR.teal, COLOR.orange, COLOR.violet, COLOR.yellow, COLOR.pink]

const services: Floor = {
  board: 0xc9e6f7,
  add(group) {
    const leaves: THREE.Object3D[] = []
    for (let row = 0; row < 3; row++)
      for (let column = 0; column < 9; column++) {
        const mine = (column * 5 + row * 7) % 11 < 4
        const x = -4 + column
        const y = row * 0.72
        const z = -0.1 - row * 0.85
        const leaf = solid(
          [
            box(
              [0.56, 0.78, 0.07],
              [0.28, 0.39, 0],
              DOORS[(column + row) % DOORS.length],
            ),
            box([0.08, 0.08, 0.06], [0.46, 0.38, 0.05], COLOR.lamp),
          ],
          0,
        )
        leaf.position.set(x - 0.28, y, z + 0.46)
        if (mine) leaves.push(leaf)
        group.add(
          paint(
            solid(
              [
                box([0.96, y + 1.08, 0.8], [x, (y + 1.08) / 2, z], COLOR.cream),
                box([0.6, 0.82, 0.04], [x, y + 0.41, z + 0.41], COLOR.night),
              ],
              0.2,
            ),
            !mine,
          ),
          paint(leaf, !mine),
        )
      }
    let opened = 0
    return (walked) => {
      const count = Math.round(walked * leaves.length)
      if (count > opened) cue('door')
      opened = count
      leaves.forEach((leaf, i) => {
        const at = (leaf.position.x + 4.3) / 8.6
        leaf.rotation.y =
          -1.9 * smooth(at - 0.03, at + 0.12 + i * 0.001, walked)
      })
    }
  },
}

const records: Floor = {
  add(group) {
    const slip = letter(1.1)
    group.add(
      pencil(drum([-1.6, 0, -0.9], 1.35, COLOR.green)),
      pencil(
        solid([
          box([2.2, 1.5, 0.9], [2.5, 0.75, -1.1], COLOR.orange),
          ...[0, 1, 2].flatMap((i) =>
            [0, 1].map((j) =>
              box(
                [0.55, 0.5, 0.06],
                [1.8 + i * 0.7, 0.42 + j * 0.65, -0.63],
                COLOR.cream,
              ),
            ),
          ),
        ]),
      ),
      place(sign('MongoDB', 1.7, 0.42, '#fff3d6'), [-1.6, 0.75, 0.5]),
      place(sign('Redis', 1.2, 0.4, '#fff3d6'), [2.5, 1.8, -0.9]),
      slip,
    )
    return (walked) => {
      const drop = smooth(0.35, 0.6, walked)
      slip.visible = walked > 0.3 && drop < 0.99
      slip.position.set(-1.6, 3 - drop * 1.5, -0.9)
    }
  },
}

const payments: Floor = {
  board: 0xffe39a,
  add(group) {
    const coins = [5, 8, 4, 7].map((count, i) => {
      const stack = solid(
        Array.from({ length: count }, (_, k) =>
          tube(
            0.46,
            0.13,
            [0, 0.07 + k * 0.145, 0],
            k % 2 ? 0xffd35c : COLOR.yellow,
          ),
        ),
        0.2,
      )
      stack.position.set(-0.6 + i * 1.25, 0, -0.5 - (i % 2) * 0.8)
      return stack
    })
    group.add(
      solid([
        box([2.3, 1.3, 1.2], [-3, 0.65, -0.9], COLOR.teal),
        box([2.6, 0.16, 1.5], [-3, 1.38, -0.9], COLOR.cream),
        box([1.5, 0.6, 0.08], [-3, 0.75, -0.28], COLOR.night),
        box([1.9, 0.1, 0.5], [-3, 0.36, -0.1], COLOR.cream),
      ]),
      place(sign('₹', 0.9, 0.9, '#ffd94d'), [-3, 1.95, -0.6]),
      ...coins,
    )
    return (walked, m) =>
      coins.forEach((stack, i) => {
        stack.position.y =
          walked > 0.1
            ? Math.max(0, Math.sin(m.time * 2.4 - i * 0.8)) * 0.35
            : 0
      })
  },
}

export const apuniFloors = [services, records, payments]
