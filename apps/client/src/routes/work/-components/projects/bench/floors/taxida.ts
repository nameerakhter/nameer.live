import * as THREE from 'three'

import { cue } from '../../../../../-components/sound/cues'
import { Cab } from '../../../../../-components/story/cab'
import { smooth } from '../../../../../-components/story/math'
import {
  COLOR,
  type Floor,
  ball,
  box,
  browser,
  colour,
  letter,
  pencil,
  phone,
  place,
  sign,
  solid,
  strip,
  tube,
} from '../parts'

const alerts: Floor = {
  board: 0xffdf8c,
  add(group) {
    const roads = [
      strip([
        [-1.6, -0.5],
        [0.4, -1.7],
        [2.9, -1.7],
      ]),
      strip([
        [-1.6, -0.5],
        [0.4, 0.5],
        [2.9, 0.5],
      ]),
    ]
    const signs = [
      place(sign('Web Push', 1.7, 0.42, '#fff3d6'), [1.2, 0.5, -1.35]),
      place(sign('Firebase', 1.7, 0.42, '#fff3d6'), [1.2, 0.5, 0.86]),
    ]
    group.add(
      solid(roads.flat(), 0),
      solid([
        box([2.1, 1.7, 1.3], [-2.4, 0.85, -0.5], COLOR.yellow),
        box([2.4, 0.2, 1.6], [-2.4, 1.8, -0.5], COLOR.teal),
        box([1.2, 0.18, 0.1], [-2.4, 1.2, 0.18], COLOR.ink),
        box([0.1, 0.6, 0.6], [-1.32, 0.55, -0.5], COLOR.ink),
        box([1.3, 0.5, 0.05], [-2.4, 0.55, 0.18], COLOR.cream),
      ]),
      pencil(browser([3.6, 0, -1.7], COLOR.cream, 1.7)),
      pencil(phone([3.6, 0, 0.45], COLOR.cream, 1.6)),
      ...signs,
    )
    const post = [letter(1.1), letter(1.1)]
    group.add(...post)
    return (walked, m) => {
      const sent = smooth(0.4, 0.5, walked)
      post.forEach((mail, i) => {
        const t = ((m.time / 3.4 + i * 0.5) % 1) * 1.15
        const failed = i === 1
        const way = failed
          ? t < 0.3
            ? t * 1.7
            : t < 0.45
              ? 0.51 - (t - 0.3) * 3.4
              : (t - 0.45) * 1.8
          : t
        const u = Math.min(1, Math.max(0, way))
        const z = i ? 0.5 : -1.7
        const bend = Math.min(1, u / 0.42)
        mail.visible = sent > 0.5 && u < 0.97
        mail.position.set(
          u < 0.42 ? -1.4 + bend * 1.8 : 0.4 + ((u - 0.42) / 0.58) * 2.5,
          0.45 + Math.abs(Math.sin(u * 14)) * 0.12,
          -0.5 + (z + 0.5) * bend,
        )
        mail.rotation.y = 0.5
      })
    }
  },
}

const operator: Floor = {
  board: 0xbfe8d4,
  add(group) {
    const bell = new THREE.Group()
    bell.add(
      solid([
        {
          geometry: new THREE.LatheGeometry(
            [
              [0.02, -0.72],
              [0.46, -0.72],
              [0.42, -0.62],
              [0.27, -0.42],
              [0.22, -0.14],
              [0.02, 0],
            ].map(([x, y]) => new THREE.Vector2(x, y)),
            24,
          ),
          color: COLOR.yellow,
        },
        ball(0.11, [0, -0.8, 0], COLOR.night),
      ]),
    )
    bell.position.set(-3.1, 2.25, -0.9)
    const cabs = [COLOR.yellow, COLOR.teal].map((shade, i) => {
      const cab = new Cab(shade, 700 + i * 70)
      place(cab.object, [1 + i * 2.7, 0, -0.9 - i * 0.2], 0.56, -0.95)
      return cab
    })
    group.add(
      solid([
        box([0.16, 2.5, 0.16], [-3.9, 1.25, -0.9], COLOR.plum),
        box([1.2, 0.14, 0.16], [-3.4, 2.44, -0.9], COLOR.plum),
        box([0.5, 0.16, 0.5], [-3.9, 0.08, -0.9], COLOR.cream),
      ]),
      bell,
      phone([-1.55, 0, -0.7], COLOR.lamp, 2.1),
      ...cabs.map((cab) => colour(cab.object)),
    )
    let rung = false
    let since = 0
    return (walked, m) => {
      const ringing = walked > 0.12
      if (ringing && !rung) {
        since = m.time
        cue('bell')
      }
      rung = ringing
      const t = m.time - since
      bell.rotation.z = ringing
        ? Math.sin(t * 10.6) * 0.5 * Math.exp(-(t % 5) * 1.1)
        : 0
      cabs.forEach((cab, i) => cab.light(walked > 0.34 + i * 0.22))
    }
  },
}

const fares: Floor = {
  board: 0xffc9d4,
  add(group) {
    const partners = ['MakeMyTrip', 'Savaari', 'Mojobox']
    partners.forEach((name, i) => {
      const x = -3.9 + i * 1.75
      group.add(
        pencil(
          solid([
            box([1.5, 0.8, 0.8], [x, 0.4, -1.8], COLOR.cream),
            box([0.08, 1.5, 0.08], [x - 0.68, 0.75, -1.5], COLOR.plum),
            box([0.08, 1.5, 0.08], [x + 0.68, 0.75, -1.5], COLOR.plum),
            box([1.65, 0.1, 1.1], [x, 1.55, -1.7], COLOR.cream, [0.2, 0, 0]),
          ]),
        ),
        place(sign(name, 1.45, 0.4, '#fff3d6'), [x, 1.12, -1.32]),
      )
    })
    const beam = solid([
      box([0.86, 0.09, 0.09], [0.43, 0, 0], COLOR.cream),
      box([0.86, 0.09, 0.09], [1.29, 0, 0], COLOR.orange),
      box([0.86, 0.09, 0.09], [2.15, 0, 0], COLOR.cream),
    ])
    beam.position.set(1.55, 0.95, 0.35)
    const cab = new Cab(COLOR.yellow, 860)
    place(cab.object, [3.1, 0, -1.15], 0.56, -Math.PI / 2)
    group.add(
      solid([
        box([2.6, 0.7, 0.7], [-2.2, 0.35, 0], COLOR.violet),
        box([1, 0.06, 0.6], [-2.75, 0.75, 0], COLOR.cream, [0, 0, 0.08]),
        box([1, 0.06, 0.6], [-1.75, 0.75, 0], COLOR.cream, [0, 0, -0.08]),
        ...[0, 1, 2, 3].map((i) =>
          tube(0.2, 0.09, [-1.1, 0.75 + i * 0.1, 0], COLOR.yellow),
        ),
        box([0.3, 1.1, 0.3], [1.45, 0.55, 0.35], COLOR.teal),
      ]),
      beam,
      colour(cab.object),
      place(sign('Taxi', 0.8, 0.22, '#fff3d6'), [3.1, 0.3, 0.14]),
    )
    return (walked) => {
      beam.rotation.z = smooth(0.5, 0.72, walked) * 1.25
      cab.light(walked > 0.72)
    }
  },
}

export const taxidaFloors = [alerts, operator, fares]
