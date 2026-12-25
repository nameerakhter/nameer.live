import * as THREE from 'three'

import { cue } from '../../../../../-components/sound/cues'
import { inkMesh } from '../../../../../-components/story/ink-material'
import { random, smooth } from '../../../../../-components/story/math'
import {
  COLOR,
  type Floor,
  ball,
  box,
  colour,
  paint,
  pencil,
  solid,
  tube,
} from '../parts'

const river = (width: number, pencilled: boolean) =>
  paint(
    inkMesh(new THREE.PlaneGeometry(width, 4.6).rotateX(-Math.PI / 2), {
      color: 0x7dbcf0,
      second: 0xcdeaff,
      detail: 'water',
      detailScale: 0.25,
      hatch: 0,
    }),
    pencilled,
  )

const tent = (x: number, z: number, color: number, size = 1) => ({
  geometry: new THREE.ConeGeometry(0.62 * size, 0.95 * size, 4)
    .rotateY(Math.PI / 4)
    .translate(x, 0.475 * size, z),
  color,
})

const service: Floor = {
  board: 0xffe39a,
  add(group) {
    const water = river(4.4, false)
    water.position.set(0, 0.02, -0.5)
    const boats = [-1.6, -0.55, 0.55, 1.6]
    const flags = [-1, 1].map((side) => {
      const flag = solid([
        box(
          [0.7, 0.4, 0.04],
          [0.36, 0, 0],
          side < 0 ? COLOR.orange : COLOR.teal,
        ),
      ])
      flag.position.set(side * 1.1, 2.3, -0.75)
      return flag
    })
    group.add(
      water,
      solid([
        ...boats.map((x) => ({
          geometry: new THREE.CylinderGeometry(0.3, 0.3, 2, 14)
            .rotateX(Math.PI / 2)
            .translate(x, 0.12, -0.6),
          color: COLOR.night,
        })),
        box([5.2, 0.14, 1.1], [0, 0.45, -0.6], COLOR.cream),
        box([5.2, 0.08, 0.08], [0, 0.85, -0.1], COLOR.plum),
        box([5.2, 0.08, 0.08], [0, 0.85, -1.1], COLOR.plum),
        box([0.24, 2.1, 0.24], [-1.1, 1.2, -0.75], COLOR.plum),
        box([0.24, 2.1, 0.24], [1.1, 1.2, -0.75], COLOR.plum),
        box([2.9, 0.34, 0.5], [0, 2.05, -0.75], COLOR.orange),
      ]),
      ...flags,
      solid([
        tent(-3.7, -1.5, COLOR.orange, 1.2),
        tent(-4.2, -0.2, COLOR.yellow),
        tent(-3.1, -0.4, COLOR.pink, 0.9),
      ]),
      solid([
        box([1.7, 0.8, 0.7], [3.7, 0.4, -0.5], COLOR.teal),
        box([1, 0.7, 0.08], [3.7, 1.15, -0.6], COLOR.night),
        box([1.5, 1.6, 0.1], [3.7, 0.8, -1.9], COLOR.cream),
        box([1.1, 0.1, 0.12], [3.7, 1.25, -1.88], COLOR.night),
        box([1.1, 0.1, 0.12], [3.7, 0.95, -1.88], COLOR.night),
      ]),
    )
    return (_, m) =>
      flags.forEach((flag, i) => {
        flag.rotation.y = Math.sin(m.time * 3 + i) * 0.35
      })
  },
}

const places: Floor = {
  add(group) {
    const rnd = random(8)
    const water = river(2, true)
    water.position.set(0.2, 0.02, -0.4)
    water.rotation.y = 0.5
    const pins = Array.from({ length: 15 }, (_, i) => {
      const side = i % 2 ? 1 : -1
      const pin = pencil(
        solid(
          [
            {
              geometry: new THREE.ConeGeometry(0.2, 0.55, 14)
                .rotateX(Math.PI)
                .translate(0, 0.28, 0),
              color: [COLOR.blue, COLOR.pink, COLOR.orange, COLOR.green][i % 4],
            },
            ball(
              0.25,
              [0, 0.62, 0],
              [COLOR.blue, COLOR.pink, COLOR.orange, COLOR.green][i % 4],
            ),
          ],
          0.2,
        ),
      )
      pin.position.set(side * (1.5 + rnd() * 2.7), 0, -2.2 + rnd() * 2.8)
      return pin
    })
    const found = pins[4]
    colour(found)
    group.add(
      water,
      ...pins,
      pencil(
        solid([
          tent(-3.4, -2, COLOR.cream, 0.9),
          tent(3.8, -2, COLOR.cream, 0.9),
          tube(0.4, 1.2, [2.4, 0.6, -2], COLOR.cream, 8),
        ]),
      ),
    )
    let rung = false
    return (walked) => {
      const up = smooth(0.35, 0.6, walked)
      if (up > 0.5 && !rung) cue('temple')
      rung = up > 0.5
      found.scale.setScalar(1 + up * 1.1)
    }
  },
}

export const kumbhFloors = [service, places]
