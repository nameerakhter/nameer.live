import * as THREE from 'three'

import {
  Dog,
  type Drawings,
  Runner,
} from '../../../../-components/story/figures'
import {
  inkInstances,
  inkMesh,
} from '../../../../-components/story/ink-material'
import {
  type Bank,
  type Piece,
  assemble,
  block,
  boulder,
  clouds,
  deodar,
  gable,
  land,
  matrix,
  tuft,
} from '../../../../-components/story/kit'
import {
  fbm,
  lerp,
  random,
  ridged,
  smooth,
} from '../../../../-components/story/math'
import type { Look, Shot } from '../../../../-components/story/types'

const look: Look = {
  sky: [0x79c7e8, 0xbfe6e0, 0xffeec4],
  horizon: 0.32,
  sunColor: 0xffffff,
  sun: [0, 0, 0],
  shade: 0x8f82d2,
  ink: 0x231545,
  fogColor: 0xffe6cf,
  fog: [40, 420, 0.72],
  light: [-0.5, 0.62, 0.62],
}

const MAIL = [0xffc4c6, 0xfff3d6, 0xffd94d, 0xb9dcf8, 0xb9ead2, 0xffbfa3]
const OFFICE_X = 4.6
const HALF_VIEW = (27 / 2) * (Math.PI / 180)
const NARROWEST = 0.8

export function postOfficeShot(drawings: Drawings): Shot {
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(24, 1, 0.3, 1200)
  camera.layers.enable(1)
  const rnd = random(12)
  const ground = (x: number, z: number) =>
    (fbm(x * 0.06, z * 0.07) - 0.45) * 7 * smooth(-9, -34, z) - 0.02
  scene.add(
    land(
      ground,
      [-70, 80, -110, 12],
      [170, 120],
      {
        color: 0xffb98f,
        second: 0x4fb98a,
        detail: 'ground',
        detailScale: 0.45,
      },
      (x, z) => 0.05 + smooth(-3.4, -5, z + Math.sin(x * 0.4) * 0.5) * 0.95,
    ),
  )
  const peaks = (x: number, z: number) =>
    ridged(x * 0.011 + 8, z * 0.012 + 5, 6) *
      (30 +
        52 * Math.exp(-(((x + 62) / 40) ** 2)) +
        66 * Math.exp(-(((x - 74) / 44) ** 2))) *
      smooth(-90, -230, z) -
    5
  scene.add(
    land(
      peaks,
      [-280, 300, -340, -100],
      [210, 90],
      { color: 0xfff3e6, second: 0x7f8fe0, detail: 'rock', detailScale: 8 },
      (x, z) => smooth(50, 30, peaks(x, z)),
    ),
  )
  const trees = Array.from({ length: 150 }, () => {
    const x = lerp(-60, 66, rnd())
    const z = -17 - rnd() * 60
    const s = 2.4 + rnd() * 2.6
    return matrix(
      [x, ground(x, z) - 0.2, z],
      [s * 0.8, s * 1.6, s * 0.8],
      [0, rnd() * 6, 0],
    )
  })
  scene.add(
    inkInstances(
      deodar(5, 7),
      trees,
      { id: 640, detail: 'leaf', detailScale: 0.6 },
      [0x1f8a78, 0x2a7f8c, 0x3aa583],
    ),
  )
  const grass = Array.from({ length: 200 }, () => {
    const x = lerp(-20, 26, rnd())
    const z = 3.4 + rnd() * 2.6
    return matrix([x, 0, z], 0.2 + rnd() * 0.3, [0, rnd() * 6, 0])
  })
  scene.add(
    inkInstances(
      tuft(3),
      grass,
      { flat: true, fine: true, sway: 0.08 },
      [0x2fa58a, 0x57c48a],
    ),
  )
  const stones = Array.from({ length: 12 }, (_, i) =>
    matrix([-17 + i * 3.4 + rnd() * 2, 0, -3.6 - rnd()], 0.18 + rnd() * 0.26),
  )
  scene.add(inkInstances(boulder(4), stones, { color: 0xc9bff0, id: 660 }))
  const banks: Bank[] = Array.from({ length: 7 }, (_, i) => ({
    x: -96 + i * 32 + rnd() * 9,
    y: 27 + rnd() * 14,
    z: -160,
    size: 9 + rnd() * 6,
    spread: 20 + rnd() * 8,
  }))
  const sky = clouds(banks, 34, { color: 0xffffff })
  scene.add(sky, office(rnd), village(rnd), signboard(), postbox())

  const runner = new Runner(drawings)
  runner.attach(scene)
  const dog = new Dog(drawings)
  scene.add(dog.mesh)
  const shadow = { center: new THREE.Vector3(1.5, 1, -2), size: 13 }

  return {
    scene,
    camera,
    look,
    shadow,
    update(m) {
      const p = m.progress
      const arrive = smooth(0, 0.9, p)
      const tall = m.aspect < 2.1
      runner.pose = p > 0.88 ? 'give' : 'auto'
      runner.place(lerp(-7.5, 1.25, arrive), 0, -0.3, p > 0.88 ? 0.5 : 0, m)
      dog.pose = p > 0.8 ? 'sit' : 'run'
      dog.place(lerp(-9.6, -0.35, arrive), 0, 0.15, p > 0.8 ? -0.5 : 0, m)
      const upright = m.aspect < 1
      const back = Math.max(1, NARROWEST / m.aspect)
      const half = Math.atan(Math.tan(HALF_VIEW) * back)
      const left = upright ? 0.22 : 0
      camera.fov = tall ? (half * 360) / Math.PI : 21
      camera.position.set(
        (tall ? 3 - left : -0.4) + m.pointer.x * 0.5,
        2.7 + m.pointer.y * 0.25,
        20,
      )
      camera.lookAt(tall ? 3.1 - left : -0.2, tall ? 4.5 : 2.55, -2.4)
      sky.position.x = Math.sin(m.time * 0.05) * 5
    },
  }
}

function office(rnd: () => number) {
  const wood = 0x8a4a7a
  const pieces: Piece[] = [
    { geometry: block([8.4, 0.36, 5], [0, 0.18, -4.3]), color: 0xc9bff0 },
    { geometry: block([7.4, 3.3, 0.24], [0, 1.9, -6.1]), color: 0x4a3d94 },
    { geometry: block([0.24, 3.3, 3], [-3.6, 1.9, -4.7]), color: 0xfff3d6 },
    { geometry: block([0.24, 3.3, 3], [3.6, 1.9, -4.7]), color: 0xfff3d6 },
    { geometry: block([1.5, 3.3, 0.3], [-3, 1.9, -3.2]), color: 0xfff3d6 },
    { geometry: block([1.5, 3.3, 0.3], [3, 1.9, -3.2]), color: 0xfff3d6 },
    { geometry: block([4.6, 0.7, 0.3], [0, 3.25, -3.2]), color: 0xfff3d6 },
    { geometry: block([4.6, 0.95, 0.3], [0, 0.75, -3.2]), color: 0xffc4c6 },
    { geometry: block([5.1, 0.14, 0.9], [0, 1.28, -2.95]), color: wood },
    { geometry: gable(8.8, 1.9, 5.6, [0, 3.5, -4.4]), color: 0x35b3a4 },
    { geometry: block([0.6, 1.1, 0.6], [2.6, 5, -5]), color: 0xffbfa3 },
  ]
  for (const x of [-3.05, 3.05])
    pieces.push(
      { geometry: block([0.8, 1.2, 0.1], [x, 2.15, -3.02]), color: 0x4a3d94 },
      { geometry: block([0.98, 0.12, 0.2], [x, 1.5, -2.98]), color: wood },
    )
  for (let column = 0; column < 7; column++)
    for (let row = 0; row < 3; row++) {
      const x = -1.95 + column * 0.65
      const y = 1.62 + row * 0.5
      pieces.push({
        geometry: block([0.62, 0.46, 0.3], [x, y, -5.8]),
        color: row % 2 === column % 2 ? 0xc58a5a : 0xb0744e,
      })
      if (rnd() < 0.78)
        pieces.push({
          geometry: block(
            [0.34 + rnd() * 0.14, 0.26 + rnd() * 0.1, 0.06],
            [x, y - 0.04, -5.6],
            [0, 0, (rnd() - 0.5) * 0.5],
          ),
          color: MAIL[Math.floor(rnd() * MAIL.length)],
        })
    }
  for (let i = 0; i < 9; i++)
    pieces.push({
      geometry: block(
        [0.5 + rnd() * 0.3, 0.09 + rnd() * 0.16, 0.4],
        [-1.9 + i * 0.46, 1.44, -2.95 + rnd() * 0.2],
        [0, (rnd() - 0.5) * 0.7, 0],
      ),
      color: MAIL[i % MAIL.length],
    })
  const mesh = inkMesh(assemble(pieces), { id: 380, detail: 'wall' })
  mesh.position.x = OFFICE_X
  return mesh
}

function signboard() {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 256
  const c = canvas.getContext('2d')!
  c.fillStyle = '#ffd94d'
  c.fillRect(0, 0, 1024, 256)
  c.fillStyle = '#231545'
  c.font = '172px "Yatra One"'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillText('Post office', 512, 142)
  const texture = new THREE.CanvasTexture(canvas)
  texture.anisotropy = 8
  const face = inkMesh(new THREE.PlaneGeometry(4.2, 1.05), {
    map: texture,
    flat: true,
    id: 520,
  })
  face.position.z = 0.12
  const group = new THREE.Group()
  group.add(
    inkMesh(block([4.42, 1.26, 0.2], [0, 0, 0]), { color: 0x8a4a7a, id: 530 }),
    face,
  )
  group.position.set(OFFICE_X, 4.25, -1.75)
  group.rotation.z = -0.018
  return group
}

function postbox() {
  const profile = [
    [0.02, 0],
    [0.5, 0],
    [0.5, 0.16],
    [0.4, 0.2],
    [0.4, 1.35],
    [0.5, 1.4],
    [0.46, 1.56],
    [0.24, 1.74],
    [0.02, 1.8],
  ].map(([x, y]) => new THREE.Vector2(x, y))
  const mesh = inkMesh(
    assemble([
      { geometry: new THREE.LatheGeometry(profile, 26), color: 0xffc21f },
      { geometry: block([0.44, 0.1, 0.12], [0, 1.16, 0.38]), color: 0x231545 },
      { geometry: block([0.34, 0.3, 0.06], [0, 0.78, 0.39]), color: 0xfff3d6 },
    ]),
    { id: 580, hatch: 0.5 },
  )
  mesh.position.set(9.7, 0, -1.6)
  mesh.rotation.y = -0.2
  return mesh
}

function village(rnd: () => number) {
  const walls = [0xfff3d6, 0xffc4c6, 0xffe39a, 0xb9dcf8]
  const roofs = [0x7d62c9, 0x35b3a4, 0xb2476b]
  const pieces = Array.from({ length: 11 }, (_, i): Piece[] => {
    const x = -34 + i * 4.6 + rnd() * 2 + (i > 6 ? 14 : 0)
    const z = -20 - rnd() * 12
    const height = 2.2 + rnd() * 1.6
    return [
      {
        geometry: block([3, height + 3, 2.8], [x, height / 2 - 0.4, z]),
        color: walls[i % 4],
      },
      {
        geometry: gable(3.6, 1.2, 3.6, [x, height + 1, z]),
        color: roofs[i % 3],
      },
      {
        geometry: block([0.6, 0.8, 0.1], [x, height - 0.2, z + 1.42]),
        color: 0x4a3d94,
      },
    ]
  }).flat()
  return inkMesh(assemble(pieces), { id: 440, detail: 'wall' })
}
