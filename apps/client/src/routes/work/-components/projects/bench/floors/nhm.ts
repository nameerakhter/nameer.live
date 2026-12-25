import * as THREE from 'three'

import { cue } from '../../../../../-components/sound/cues'
import { smooth } from '../../../../../-components/story/math'
import {
  COLOR,
  type Floor,
  box,
  pencil,
  place,
  sign,
  solid,
  tube,
} from '../parts'

const roles: Floor = {
  board: 0xffe39a,
  add(group) {
    const doors = [-1, 1].map((side) => {
      const door = solid([
        box([1.05, 1.9, 0.12], [side * -0.52, 0.95, 0], COLOR.teal),
        box([0.7, 0.6, 0.05], [side * -0.52, 1.35, 0.07], COLOR.mint),
        box([0.7, 0.6, 0.05], [side * -0.52, 0.55, 0.07], COLOR.mint),
      ])
      door.position.set(side * 1.06, 0, -0.7)
      return door
    })
    const key = (shade: number) =>
      solid([
        { geometry: new THREE.TorusGeometry(0.26, 0.09, 8, 20), color: shade },
        box([0.95, 0.13, 0.13], [0.68, 0, 0], shade),
        box([0.12, 0.28, 0.1], [0.85, -0.16, 0], shade),
        box([0.12, 0.28, 0.1], [1.06, -0.16, 0], shade),
      ])
    const keys = [COLOR.yellow, COLOR.pink].map((shade, i) =>
      place(key(shade), [i ? 2.9 : -3.7, 1.15, -0.4]),
    )
    group.add(
      solid([
        box([0.4, 2.5, 0.6], [-1.3, 1.25, -0.8], COLOR.violet),
        box([0.4, 2.5, 0.6], [1.3, 1.25, -0.8], COLOR.violet),
        box([3.4, 0.5, 0.75], [0, 2.6, -0.8], COLOR.violet),
        box([2.2, 0.5, 0.5], [-2.7, 0.25, -0.9], COLOR.cream),
        box([2.2, 0.5, 0.5], [2.7, 0.25, -0.9], COLOR.cream),
      ]),
      place(sign('Admin', 1.3, 0.4, '#fff3d6'), [-3.2, 0.28, -0.63]),
      place(sign('Participant', 1.5, 0.4, '#fff3d6'), [3.1, 0.28, -0.63]),
      ...doors,
      ...keys,
    )
    let opened = false
    return (walked, m) => {
      const open = smooth(0.42, 0.62, walked)
      if (open > 0.2 && !opened) cue('creak')
      opened = open > 0.2
      doors.forEach((door, i) => (door.rotation.y = (i ? -1 : 1) * open * 1.35))
      const [admin, other] = keys
      admin.position.x = -3.7 + smooth(0.15, 0.42, walked) * 2.5
      admin.position.y = 1.15 + Math.sin(m.time * 2) * 0.06
      other.position.y = 1.15 + Math.sin(m.time * 2 + 2) * 0.06
    }
  },
}

const checks: Floor = {
  board: 0xffc4c6,
  add(group) {
    const cards = Array.from({ length: 5 }, (_, i) => {
      const wrong = i === 2
      const card = solid(
        [
          box([0.9, 0.06, 0.66], [0, 0, 0], wrong ? COLOR.orange : COLOR.cream),
          box([0.6, 0.03, 0.08], [0, 0.045, -0.14], COLOR.night),
          box([0.6, 0.03, 0.08], [0, 0.045, 0.06], COLOR.night),
        ],
        0,
      )
      return { card, wrong }
    })
    const stamp = solid([
      box([1.05, 0.22, 0.8], [0, 0, 0], COLOR.night),
      tube(0.16, 0.9, [0, 0.55, 0], COLOR.yellow, 14),
    ])
    group.add(
      solid([
        box([8.8, 0.28, 1], [0, 0.5, -0.8], COLOR.blue),
        ...[-3.8, -1.3, 1.3, 3.8].map((x) =>
          box([0.22, 0.4, 0.8], [x, 0.2, -0.8], COLOR.plum),
        ),
        box([0.3, 2.6, 0.3], [-0.9, 1.3, -1.7], COLOR.teal),
        box([0.3, 2.6, 0.3], [0.9, 1.3, -1.7], COLOR.teal),
        box([2.3, 0.36, 1.6], [0, 2.6, -1.1], COLOR.teal),
      ]),
      ...cards.map(({ card }) => card),
      stamp,
    )
    return (walked, m) => {
      const belt = m.time * 0.17 + walked * 0.5
      let pressing = 0
      cards.forEach(({ card, wrong }, i) => {
        const u = (belt + i / 5) % 1
        const x = -4 + u * 8
        const off = wrong ? smooth(0.54, 0.68, u) : 0
        pressing = Math.max(pressing, 1 - smooth(0, 0.55, Math.abs(x)))
        card.position.set(
          x - off * (x - 0.5),
          0.68 - off * 0.62,
          -0.8 + off * 1.15,
        )
        card.rotation.set(off * 0.5, off * 0.8, 0)
      })
      stamp.position.set(0, 1.75 - pressing * 0.85, -0.8)
    }
  },
}

const hours: Floor = {
  add(group) {
    const shade = new THREE.Shape()
    shade.moveTo(-1.2, 0)
    shade.lineTo(1.25, 0)
    shade.lineTo(1.25, 1.75)
    shade.closePath()
    const hand = solid([box([1.35, 0.04, 0.14], [0.68, 0, 0], COLOR.ink)], 0)
    hand.position.set(-0.4, 0.5, -0.6)
    group.add(
      pencil(
        solid([
          tube(1.95, 0.24, [-0.4, 0.12, -0.6], COLOR.cream, 44),
          tube(1.65, 0.2, [-0.4, 0.34, -0.6], COLOR.mint, 44),
          {
            geometry: new THREE.ExtrudeGeometry(shade, {
              depth: 0.16,
              bevelEnabled: false,
            }).translate(-0.4, 0.42, -0.68),
            color: COLOR.cream,
          },
          ...Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2
            return box(
              [0.24, 0.07, 0.07],
              [-0.4 + Math.cos(a) * 1.45, 0.47, -0.6 + Math.sin(a) * 1.45],
              COLOR.night,
              [0, -a, 0],
            )
          }),
        ]),
      ),
      hand,
      place(sign('50,000+', 1.9, 0.62, '#ffd94d'), [3.2, 0.5, -0.7]),
      pencil(solid([box([2.1, 0.8, 0.3], [3.2, 0.45, -0.88], COLOR.cream)])),
    )
    let ticks = 0
    return (walked, m) => {
      const tick = Math.floor(walked * 12)
      if (tick > ticks) cue('tick', tick)
      ticks = tick
      hand.rotation.y = -(tick / 12) * Math.PI * 2 - Math.floor(m.time) * 0.02
    }
  },
}

export const nhmFloors = [roles, checks, hours]
