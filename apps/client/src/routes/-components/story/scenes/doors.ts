import * as THREE from 'three'

import { cue } from '../../sound/cues'
import { type Drawings, Runner } from '../figures'
import { around } from '../framing'
import { inkInstances } from '../ink-material'
import {
  assemble,
  block,
  blossom,
  clouds,
  deodar,
  gable,
  land,
  matrix,
} from '../kit'
import { clamp, fbm, lerp, random, ridged, smooth } from '../math'
import type { Look, Shot } from '../types'

const look: Look = {
  sky: [0x1597b5, 0x6fd0cf, 0xf4f3c0],
  horizon: 0.55,
  sunColor: 0xffffff,
  sun: [0, 0, 0],
  shade: 0x8a86d6,
  ink: 0x1a1a48,
  fogColor: 0xc9ecdf,
  fog: [45, 420, 0.7],
  light: [-0.55, 0.62, 0.55],
}

const DOORS = 1000
const RISE = 2.75
const RUN = 3.1
const LANE = 0
const WALLS = [
  0xfff4e0, 0xffd9c7, 0xffc94d, 0x9fd8e8, 0xf79a8b, 0xfff4e0, 0xc9b8f0,
]
const DOOR_HUES = [0xe8372c, 0x1f8f86, 0x2f55c4, 0xffb51f, 0xb02f6b, 0x178a58]

const TOP = 13.5

const slope = (z: number) => {
  const row = Math.min(-z / RUN, TOP)
  const base = Math.floor(row)
  return z > -0.4 ? 0 : (base + smooth(0.72, 0.8, row - base)) * RISE
}

type Leaf = {
  x: number
  y: number
  z: number
  hue: number
  flip: number
  open: number
}

export function doorsShot(drawings: Drawings): Shot {
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(30, 1, 0.3, 2000)
  camera.layers.enable(1)
  const rnd = random(77)
  scene.add(
    land(
      (x, z) => slope(z) - 0.02 + (fbm(x * 0.3, z) - 0.5) * 0.12,
      [-62, 62, -62, 60],
      [60, 620],
      { color: 0xf1c79a, detail: 'ground', detailScale: 0.4 },
    ),
  )
  const h = (x: number, z: number) =>
    34 + ridged(x * 0.007 + 3, z * 0.007 + 2, 6) * 150 * smooth(-60, -260, z)
  scene.add(
    land(
      h,
      [-380, 380, -420, -62],
      [180, 90],
      { color: 0xfff4e2, second: 0x4e8fc4, detail: 'rock', detailScale: 9 },
      (x, z) => smooth(108, 62, h(x, z)),
    ),
  )
  scene.add(
    clouds(
      [
        { x: -95, y: 104, z: -230, size: 20, spread: 50 },
        { x: 105, y: 116, z: -250, size: 22, spread: 56 },
      ],
      4,
      { color: 0xffffff },
    ),
  )

  const walls: THREE.Matrix4[][] = [[], []]
  const wallHues: number[][] = [[], []]
  const windows: THREE.Matrix4[] = []
  const leaves: Leaf[] = []
  const trees: THREE.Matrix4[] = []
  const pots: THREE.Matrix4[] = []
  for (let row = 0; leaves.length < DOORS; row++) {
    const y = row * RISE
    const z = -row * RUN - 1.55
    let x = -58 + rnd() * 3
    while (x < 58 && leaves.length < DOORS) {
      const doors = 2 + Math.floor(rnd() * 3)
      const width = doors * 0.98 + 0.45
      const height = 2.15 + rnd() * 0.75
      const kind = rnd() < 0.55 ? 0 : 1
      const c = x + width / 2
      walls[kind].push(matrix([c, y, z], [width, height, 1]))
      wallHues[kind].push(WALLS[Math.floor(rnd() * WALLS.length)])
      for (let d = 0; d < doors && leaves.length < DOORS; d++) {
        leaves.push({
          x: x + 0.72 + d * 0.98,
          y,
          z: z + 0.93,
          hue: DOOR_HUES[Math.floor(rnd() * DOOR_HUES.length)],
          flip: rnd() < 0.5 ? 1 : -1,
          open: 0,
        })
        if (rnd() < 0.7)
          windows.push(
            matrix(
              [x + 0.72 + d * 0.98, y + 1.72, z + 0.92],
              [1, 0.8 + rnd() * 0.3, 1],
            ),
          )
        if (rnd() < 0.3)
          pots.push(
            matrix([x + 1.22 + d * 0.98, y + 0.12, z + 1.1], 0.17, [
              0.7,
              rnd() * 6,
              0,
            ]),
          )
      }
      x += width + 0.18 + (rnd() < 0.16 ? 1.7 : 0)
      if (rnd() < 0.2)
        trees.push(
          matrix([x - 0.5, y - 0.1, z - 0.4], [1.7, 2.6 + rnd() * 1.9, 1.7]),
        )
    }
  }
  for (let i = 0; i < 130; i++) {
    const s = 3 + rnd() * 3
    trees.push(
      matrix(
        [(rnd() - 0.5) * 120, TOP * RISE - 1.6, -45 - rnd() * 15],
        [s * 0.8, s * 1.4, s * 0.8],
      ),
    )
  }
  const flat = assemble([
    { geometry: block([1, 1, 1.8], [0, 0.5, 0]), color: 0xffffff },
    { geometry: block([1.03, 0.07, 1.95], [0, 1.03, 0]), color: 0xe9d9ff },
    { geometry: block([1.0, 0.1, 0.1], [0, 1.1, 0.9]), color: 0xffffff },
  ])
  const pitched = assemble([
    { geometry: block([1, 1, 1.8], [0, 0.5, 0]), color: 0xffffff },
    { geometry: gable(1.08, 0.34, 2.3, [0, 0.99, 0]), color: 0x8791c9 },
  ])
  scene.add(
    inkInstances(
      pitched,
      walls[0],
      { detail: 'wall', id: 100, hatch: 0.6 },
      wallHues[0],
    ),
  )
  scene.add(
    inkInstances(
      flat,
      walls[1],
      { detail: 'wall', id: 300, hatch: 0.6 },
      wallHues[1],
    ),
  )
  const pane = assemble([
    { geometry: block([0.44, 0.44, 0.05], [0, 0, 0]), color: 0x2b3a78 },
    { geometry: block([0.54, 0.06, 0.12], [0, -0.25, 0]), color: 0xffffff },
  ])
  scene.add(inkInstances(pane, windows, { id: 500, hatch: 0 }))
  scene.add(
    inkInstances(
      deodar(5),
      trees,
      { id: 640, detail: 'leaf', detailScale: 0.4, sway: 0.01 },
      [0x178a78, 0x2a9d74, 0x135a72],
    ),
  )
  scene.add(
    inkInstances(
      blossom(),
      pots,
      { id: 760, hatch: 0 },
      [0xff4f6d, 0xffb51f, 0xff8fb0],
    ),
  )
  scene.add(
    inkInstances(
      block([0.6, 1.24, 0.06], [0, 0.62, 0]),
      leaves.map((l) => matrix([l.x, l.y, l.z - 0.02])),
      { color: 0xffdf6b, flat: true, id: 860 },
    ),
  )
  const panel = assemble([
    { geometry: block([0.54, 1.2, 0.06], [0.27, 0.61, 0]), color: 0xffffff },
    {
      geometry: block([0.36, 0.4, 0.03], [0.27, 0.87, 0.035]),
      color: 0xe3dcf5,
    },
    {
      geometry: block([0.36, 0.34, 0.03], [0.27, 0.36, 0.035]),
      color: 0xe3dcf5,
    },
  ])
  const doors = inkInstances(
    panel,
    leaves.map((l) => matrix([l.x, l.y, l.z])),
    { id: 960, hatch: 0 },
    leaves.map((l) => l.hue),
  )
  scene.add(doors)

  const bunting: THREE.Matrix4[] = []
  for (let line = 0; line < 6; line++) {
    const y = 4 + line * 4.6
    const z = -((y - 4) / RISE) * RUN + 1.6
    for (let i = 0; i <= 46; i++) {
      const t = i / 46
      bunting.push(
        matrix(
          [
            lerp(-30, 30, t) + (line % 2) * 5,
            y + 2.6 - Math.sin(((t * 3) % 1) * Math.PI) * 1.1,
            z,
          ],
          [0.42, 0.52, 1],
          [0, 0, 0],
        ),
      )
    }
  }
  const flag = new THREE.BufferGeometry()
  flag.setAttribute(
    'position',
    new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0, -1, 0], 3),
  )
  flag.setAttribute(
    'normal',
    new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3),
  )
  flag.setIndex([0, 2, 1])
  scene.add(
    inkInstances(
      flag,
      bunting,
      { id: 1100, side: THREE.DoubleSide, flat: true },
      [0xe8372c, 0xffffff, 0xffb51f, 0x2f55c4, 0x178a58],
    ),
  )

  const runner = new Runner(drawings)
  runner.attach(scene)
  const shadow = { center: new THREE.Vector3(0, 14, -12), size: 34 }
  const hinge = new THREE.Object3D()
  const aim = new THREE.Vector3()
  const spot = new THREE.Vector3()
  let lastTwo = -1

  const subject = new THREE.Box3()

  return {
    scene,
    camera,
    look,
    subject,
    shadow,
    update(m) {
      const x = lerp(-9.5, 8, m.progress)
      const y = LANE * RISE
      const z = 1.7
      runner.place(x, slope(z), z, 0, m)
      around(subject, runner.object)
      camera.position.set(
        lerp(-6, 4, m.progress) + m.pointer.x * 1.2,
        y + lerp(2.6, 13, smooth(0, 1, m.progress)) + m.pointer.y * 0.8,
        lerp(19, 46, smooth(0, 1, m.progress)),
      )
      camera.lookAt(
        lerp(-6, 1, m.progress),
        y + lerp(3.4, 15, smooth(0, 1, m.progress)),
        -12,
      )
      camera.fov = m.aspect < 1 ? 44 : 30
      if (m.twos === lastTwo) return
      lastTwo = m.twos
      camera.updateMatrixWorld()
      spot
        .set(m.pointer.x, m.pointer.y, 0.5)
        .unproject(camera)
        .sub(camera.position)
        .normalize()
      const spread = lerp(2, 62, smooth(0.05, 0.85, m.progress))
      leaves.forEach((l, i) => {
        aim.set(l.x, l.y + 0.6, l.z).sub(camera.position)
        const along = aim.dot(spot)
        const near =
          Math.sqrt(Math.max(0, aim.lengthSq() - along * along)) < 2.4 &&
          m.pointer.active
        const reach = Math.hypot(l.x - x, (l.y - y) * 1.5)
        const want = near || reach < spread - ((i * 37) % 11) ? 1 : 0
        const shut = l.open < 0.5
        l.open = lerp(l.open, want, 0.34)
        if (shut && l.open >= 0.5) cue('door')
        const angle = -l.open * 1.9
        hinge.position.set(l.x - 0.27 * l.flip, l.y, l.z + 0.03)
        hinge.rotation.set(0, l.flip > 0 ? angle : Math.PI - angle, 0)
        hinge.scale.set(1, 1, l.flip)
        hinge.updateMatrix()
        doors.setMatrixAt(i, hinge.matrix)
      })
      doors.instanceMatrix.needsUpdate = true
      shadow.center.set(clamp(x, -8, 8), 14, -12)
    },
  }
}
