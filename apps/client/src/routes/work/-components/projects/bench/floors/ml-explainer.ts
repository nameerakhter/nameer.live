import { cue } from '../../../../../-components/sound/cues'
import { random, smooth } from '../../../../../-components/story/math'
import { COLOR, type Floor, ball, box, solid, strip } from '../parts'

const curve = (x: number) => 0.2 + x * x * 0.17

const explorer: Floor = {
  board: 0xffc9d4,
  add(group) {
    const slices = 34
    const ground = solid(
      Array.from({ length: slices }, (_, i) => {
        const x = -3.5 + (i / (slices - 1)) * 7
        return box(
          [7 / slices + 0.02, curve(x), 1.3],
          [x, curve(x) / 2, -1],
          i % 2 ? COLOR.teal : COLOR.mint,
        )
      }),
      0.2,
    )
    const marble = solid([ball(0.38, [0, 0, 0], COLOR.orange)])
    group.add(ground, marble)
    let settled = false
    return (walked, m) => {
      const held = 1 - smooth(0.2, 0.32, walked)
      const t = Math.max(0, walked - 0.25) * 9
      const swing = Math.exp(-t * 0.62) * Math.cos(t * 2.3)
      const x = held > 0.5 ? -3.1 : -3.1 * swing
      marble.position.set(
        x,
        curve(x) + 0.36 + (held > 0.5 ? 0.3 + Math.sin(m.time * 3) * 0.08 : 0),
        -1,
      )
      marble.rotation.z = -x * 2.6
      if (walked > 0.9 && !settled) cue('knock')
      settled = walked > 0.9
    }
  },
}

const model: Floor = {
  board: 0xffe39a,
  add(group) {
    const rnd = random(21)
    const dots = Array.from({ length: 16 }, (_, i) => {
      const x = -3.7 + (i / 15) * 7.4
      return ball(
        0.17,
        [x, 0.2, -0.75 - x * 0.3 + (rnd() - 0.5) * 1.1],
        i % 3 ? COLOR.violet : COLOR.blue,
      )
    })
    const line = solid([box([8.4, 0.3, 0.14], [0, 0.2, 0], COLOR.orange)])
    line.position.set(0, 0, -0.75)
    group.add(
      solid(
        [
          ...strip(
            [
              [-4.3, 0.75],
              [4.3, 0.75],
            ],
            0.08,
          ),
          ...strip(
            [
              [-4.3, 0.75],
              [-4.3, -2.4],
            ],
            0.08,
          ),
        ],
        0,
      ),
      solid(dots),
      line,
    )
    return (walked) => {
      const fit = smooth(0.15, 0.85, walked)
      line.rotation.y =
        -0.35 + fit * 0.64 + Math.sin(fit * 9) * (1 - fit) * 0.18
    }
  },
}

export const explainerFloors = [explorer, model]
