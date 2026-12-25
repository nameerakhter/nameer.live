import * as THREE from 'three'

import {
  inkInstances,
  inkMesh,
} from '../../../../-components/story/ink-material'
import { assemble, block, matrix } from '../../../../-components/story/kit'
import { type Section, SECTIONS, dateName, yearAndMonth } from '../timeline'

import { board } from './board'
import { groundAt } from './land'
import { landmark } from './landmarks'
import { MONTH, bend, placed, spotAt } from './line'
import { LINE_END } from './sidings'

const POST = 0x7d62c9

export function station(section: Section) {
  const { job, side } = section
  const start = section.from * MONTH
  const group = new THREE.Group()
  const at = side ? 3 : -3.4
  const length = side ? 24 : 34
  group.add(platform(start - 2, length, side), nameBoard(section, start, at))
  const building = landmark(job.id, start)
  if (building) group.add(building)
  return group
}

function monthPost(month: number) {
  const spot = spotAt(month * MONTH, -2.35, -0.3)
  return matrix([spot.position.x, spot.position.y, spot.position.z], 1, [
    0,
    spot.yaw,
    0,
  ])
}

export function monthPosts(months: readonly number[]) {
  const group = new THREE.Group()
  const matrices = months.map(monthPost)
  group.add(
    inkInstances(block([0.22, 1.2, 0.22], [0, 0.6, 0]), matrices, {
      color: 0xfffaf0,
      id: 700,
    }),
    inkInstances(block([0.26, 0.26, 0.26], [0, 1.24, 0]), matrices, {
      color: 0xffa51f,
      id: 706,
    }),
  )
  return group
}

export function yearSign(month: number) {
  const { year } = yearAndMonth(month)
  const group = new THREE.Group()
  const layers = [
    { fill: '#fff3d6', shift: 0 },
    { fill: '#e8574a', shift: 20 },
  ]
  layers.forEach(({ fill, shift }, i) => {
    const mesh = inkMesh(new THREE.PlaneGeometry(15, 7.5), {
      map: digits(String(year), fill, shift),
      flat: true,
      fog: 0.4,
      id: 1500 + i * 9,
    })
    mesh.position.set(0, 3.4, -i * 0.12)
    mesh.layers.set(1)
    group.add(mesh)
  })
  const legs = [-5.2, -1.8, 1.8, 5.2].map((x) => ({
    geometry: block([0.24, 5, 0.24], [x, 0.4, -0.5]),
    color: POST,
  }))
  group.add(inkMesh(assemble(legs), { id: 1520 }))
  const joins = SECTIONS.some(({ side, from }) => side && from === month)
  const spot = joins
    ? spotAt(month * MONTH - 6, -14)
    : spotAt(month * MONTH + 6.6, -25)
  const { x, z } = spot.position
  group.position.set(x, groundAt(x, z), z)
  group.rotation.y = spot.yaw * 0.5
  return group
}

function digits(text: string, fill: string, depth: number) {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 512
  const c = canvas.getContext('2d')!
  c.font = '430px "Yatra One"'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillStyle = c.strokeStyle = fill
  c.lineJoin = 'round'
  c.lineWidth = 12
  for (let d = depth; d >= 0; d--) {
    c.fillText(text, 500 + d, 262 + d)
    c.strokeText(text, 500 + d, 262 + d)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.anisotropy = 8
  return texture
}

function platform(start: number, length: number, island: boolean) {
  const [near, far] = island ? [1.55, 4.4] : [-1.55, -5.6]
  const width = Math.abs(far - near)
  const deck = new THREE.BoxGeometry(length, 0.75, width, 24, 1, 1).translate(
    length / 2,
    0.05,
    (near + far) / 2,
  )
  const edge = new THREE.BoxGeometry(length, 0.12, 0.3, 24, 1, 1).translate(
    length / 2,
    0.44,
    near + (island ? 0.15 : -0.15),
  )
  const group = new THREE.Group()
  group.add(
    inkMesh(bend(deck, start), { color: 0xe3cfe8, id: 720, detail: 'wall' }),
    inkMesh(bend(edge, start), { color: 0xffd94d, id: 726, hatch: 0 }),
  )
  return group
}

function nameBoard({ job, from }: Section, start: number, side: number) {
  const group = new THREE.Group()
  const width = Math.max(5.2, job.place.length * 0.56 + 1.4)
  const height = 2.5
  const raised = side < 0 ? 0.9 : 0
  const face = board({
    width,
    height,
    paint: '#ffd94d',
    ink: '#231545',
    border: true,
    id: 740,
    lines: [
      { text: job.place, size: 1.0, y: 0.88 },
      {
        text: job.city ? `${job.city.hindi}  ·  ${job.city.name}` : job.role,
        size: 0.46,
        y: 1.62,
      },
      { text: dateName(from), size: 0.38, y: 2.13 },
    ],
  })
  face.position.set(0, 4.7, 0.16)
  group.add(
    face,
    inkMesh(
      assemble([
        {
          geometry: block([width + 0.24, height + 0.24, 0.26], [0, 4.7, 0]),
          color: POST,
        },
        ...[-1, 1].map((end) => ({
          geometry: block(
            [0.26, 4.2 + raised, 0.26],
            [end * (width / 2 - 0.5), 1.8 - raised / 2, -0.05],
          ),
          color: POST,
        })),
      ]),
      { id: 744 },
    ),
  )
  placed(group, start, side, raised)
  return group
}

export function pegs() {
  const matrices = Array.from({ length: 9 }, (_, i) => {
    const spot = spotAt(LINE_END + 17 + i * 3.4, i % 2 ? 1.1 : -1.1, -0.3)
    return matrix([spot.position.x, spot.position.y, spot.position.z])
  })
  return inkInstances(block([0.12, 0.9, 0.12], [0, 0.4, 0]), matrices, {
    color: 0xffa51f,
    id: 712,
  })
}
