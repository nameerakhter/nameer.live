import { cue } from '../../../../../-components/sound/cues'
import type { Drawings } from '../../../../../-components/story/figures'
import { smooth } from '../../../../../-components/story/math'
import {
  COLOR,
  type Floor,
  ball,
  box,
  browser,
  colour,
  drum,
  letter,
  phone,
  place,
  sign,
  solid,
  strip,
  tube,
} from '../parts'

import { drawn } from './chat-forge'

const report: Floor = {
  board: 0xbfe8d4,
  add(group) {
    const slip = letter(1.2)
    group.add(
      browser([-3.2, 0, -1.1], COLOR.orange, 2.3),
      solid(
        strip([
          [-1.9, -0.6],
          [2.9, -0.6],
        ]),
        0,
      ),
      drum([1.1, 0, -1], 1.1, COLOR.green),
      solid([
        box([1.5, 1.2, 0.8], [3.7, 0.6, -1.1], COLOR.orange),
        box([1.1, 0.34, 0.06], [3.7, 0.85, -0.68], COLOR.cream),
        box([1.1, 0.34, 0.06], [3.7, 0.38, -0.68], COLOR.cream),
      ]),
      place(sign('MongoDB', 1.4, 0.38, '#fff3d6'), [1.1, 0.72, 0.16]),
      place(sign('Redis', 1, 0.36, '#fff3d6'), [3.7, 1.45, -0.9]),
      slip,
    )
    return (walked) => {
      const go = smooth(0.15, 0.55, walked)
      const drop = smooth(0.55, 0.72, walked)
      slip.visible = walked > 0.1 && drop < 0.99
      slip.position.set(
        -1.9 + go * 3,
        1.1 + Math.sin(go * Math.PI) * 1.5 + go * 1.2 - drop * 1.6,
        -0.6 - go * 0.4,
      )
    }
  },
}

export function strayFloors(drawings: Drawings): Floor[] {
  const rescue: Floor = {
    board: 0xb9dcf8,
    add(group) {
      const dog = colour(drawn(drawings, 'dogcurl'))
      place(dog, [3.7, 0, 0.1], 1.35, 0.4)
      const van = solid([
        box([2, 1.1, 1], [-0.3, 0.86, 0], COLOR.cream),
        box([0.8, 0.8, 0.96], [1.05, 0.7, 0], COLOR.orange),
        box([0.1, 0.4, 0.8], [1.42, 0.86, 0], COLOR.night),
        box([1.2, 0.3, 0.05], [-0.3, 0.95, 0.52], COLOR.orange),
        box([0.3, 1.2, 0.05], [-0.3, 0.95, 0.54], COLOR.orange, [0, 0, 0]),
        ...[-0.85, 0.95].map((x) => ({
          ...tube(0.3, 1.12, [0, 0, 0], COLOR.ink, 18),
          geometry: tube(0.3, 1.12, [0, 0, 0], COLOR.ink, 18)
            .geometry.rotateX(Math.PI / 2)
            .translate(x, 0.3, 0),
        })),
        ball(0.13, [0.9, 1.2, 0], COLOR.yellow),
      ])
      group.add(
        dog,
        van,
        solid(
          strip([
            [-3.8, -0.9],
            [-1.6, -0.9],
            [-0.6, -0.4],
            [2.2, -0.4],
          ]),
          0,
        ),
        phone([-4.1, 0, -1.7], COLOR.lamp, 1.7),
      )
      let there = false
      return (walked, m) => {
        const drive = smooth(0.1, 0.72, walked)
        const x = -3.2 + drive * 4.4
        van.position.set(x, 0, -0.9 + smooth(-1.6, -0.6, x) * 0.5)
        const close = drive > 0.9
        if (close && !there) cue('whine')
        there = close
        const name = close ? `dogsit${Math.floor(m.twos / 2) % 2}` : 'dogcurl'
        const drawing = drawings.get(name)
        if (drawing) dog.geometry = drawing.geometry
        dog.rotation.y = close ? Math.PI : 0.4
      }
    },
  }
  return [report, rescue]
}
