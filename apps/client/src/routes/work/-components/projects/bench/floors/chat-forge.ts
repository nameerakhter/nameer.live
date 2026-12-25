import * as THREE from 'three'

import { cue } from '../../../../../-components/sound/cues'
import type { Drawings } from '../../../../../-components/story/figures'
import { inkMesh } from '../../../../../-components/story/ink-material'
import { smooth } from '../../../../../-components/story/math'
import {
  COLOR,
  type Floor,
  box,
  browser,
  colour,
  pencil,
  solid,
  tube,
} from '../parts'

const PAGES = 12

const reading: Floor = {
  board: 0xbfe8d4,
  add(group) {
    const pages = Array.from({ length: PAGES }, (_, i) => {
      const page = solid(
        [
          box([0.78, 1.02, 0.05], [0, 0.51, 0], COLOR.cream),
          box(
            [0.58, 0.16, 0.03],
            [0, 0.84, 0.035],
            [COLOR.teal, COLOR.orange, COLOR.violet][i % 3],
          ),
          box([0.58, 0.06, 0.03], [0, 0.6, 0.035], COLOR.night),
          box([0.58, 0.06, 0.03], [0, 0.44, 0.035], COLOR.night),
          box([0.4, 0.06, 0.03], [-0.09, 0.28, 0.035], COLOR.night),
        ],
        0,
      )
      page.position.set(-0.4 + (i % 6) * 0.94, 0, i < 6 ? -1.9 : -0.5)
      return page
    })
    const glass = solid([
      {
        geometry: new THREE.TorusGeometry(0.62, 0.1, 10, 28),
        color: COLOR.orange,
      },
      box([0.16, 0.95, 0.16], [0.75, -0.8, 0], COLOR.plum, [0, 0, 0.75]),
    ])
    group.add(browser([-3.1, 0, -1.2], COLOR.sky, 2.5), ...pages, glass)
    return (walked) => {
      const at = walked * PAGES
      pages.forEach((page, i) => {
        const read = smooth(i, i + 0.8, at)
        page.position.y = Math.sin(read * Math.PI) * 0.35
        page.rotation.y = read * Math.PI * 2
      })
      const now = Math.min(PAGES - 1, Math.floor(at))
      glass.visible = walked > 0.01 && walked < 0.99
      glass.position.set(
        pages[now].position.x + 0.1,
        0.8,
        pages[now].position.z + 0.45,
      )
    }
  },
}

const finding: Floor = {
  board: 0xb9dcf8,
  add(group) {
    const cards = Array.from({ length: 24 }, (_, i) => {
      const card = solid(
        [
          box(
            [0.56, 0.85, 0.05],
            [0, 0.42, 0],
            [7, 12, 16].includes(i) ? COLOR.lamp : COLOR.cream,
          ),
          box([0.4, 0.07, 0.03], [0, 0.66, 0.035], COLOR.night),
          box([0.4, 0.07, 0.03], [0, 0.5, 0.035], COLOR.night),
        ],
        0,
      )
      card.position.set(
        -3.75 + (i % 12) * 0.68,
        0.35 + (i > 11 ? 0 : 0.85),
        i > 11 ? -0.35 : -1.5,
      )
      return card
    })
    group.add(
      solid([
        box([8.6, 0.85, 0.95], [0, 0.42, -0.35], COLOR.violet),
        box([8.6, 1.7, 0.95], [0, 0.85, -1.5], COLOR.blue),
      ]),
      ...cards,
    )
    return (walked) =>
      cards.forEach((card, i) => {
        const found = [7, 12, 16].indexOf(i)
        const rest = i > 11 ? 0.35 : 1.2
        card.position.y =
          rest +
          (found < 0
            ? 0
            : smooth(0.25 + found * 0.2, 0.4 + found * 0.2, walked) * 1)
      })
  },
}

export function chatForgeFloors(drawings: Drawings): Floor[] {
  const answering: Floor = {
    board: 0xffe39a,
    add(group) {
      const tree = drawn(drawings, 'tree')
      tree.geometry.computeBoundingBox()
      const top = tree.geometry.boundingBox?.max.y ?? 0
      if (top > 0) tree.scale.setScalar(2.8 / top)
      tree.position.set(-0.2, 0, -1)
      const birds = Array.from({ length: 5 }, (_, i) => {
        const bird = drawn(drawings, 'birdsit')
        colour(bird)
        bird.scale.setScalar(0.62)
        group.add(bird)
        return { bird, i }
      })
      group.add(
        pencil(tree),
        solid([
          box([1.5, 0.9, 0.7], [3.2, 0.45, -0.5], COLOR.orange),
          box([1.2, 0.05, 0.45], [3.2, 0.93, -0.5], COLOR.cream),
          tube(0.05, 0.6, [3.6, 1.1, -0.5], COLOR.night, 8),
        ]),
      )
      let gone = false
      return (walked, m) => {
        const flying = walked > 0.45
        if (flying && !gone) cue('wings')
        gone = flying
        birds.forEach(({ bird, i }) => {
          const fly = smooth(0.4 + i * 0.06, 1, walked)
          const name = fly > 0.02 ? `bird${(m.twos + i) % 4}` : 'birdsit'
          const drawing = drawings.get(name)
          if (drawing) bird.geometry = drawing.geometry
          bird.position.set(
            -2.2 + i * 1 + fly * (i - 1) * 0.5,
            1.7 +
              (i % 2) * 0.35 +
              fly * 0.7 +
              Math.sin(m.time * 2 + i) * 0.08 * fly,
            -0.1 + fly * 0.5,
          )
        })
      }
    },
  }
  return [reading, finding, answering]
}

export function drawn(drawings: Drawings, name: string) {
  const mesh = inkMesh(
    drawings.get(name)?.geometry ?? new THREE.BufferGeometry(),
    { hatch: 0.35 },
  )
  mesh.frustumCulled = false
  return mesh
}
