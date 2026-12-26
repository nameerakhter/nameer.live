import * as THREE from 'three'

import { cue } from '../../sound/cues'
import { Cab } from '../cab'
import { type Drawings, Runner } from '../figures'
import { around } from '../framing'
import { inkInstances, inkMesh } from '../ink-material'
import {
  type Bank,
  assemble,
  block,
  boulder,
  clouds,
  deodar,
  gable,
  land,
  matrix,
  tuft,
} from '../kit'
import { fbm, lerp, random, ridged, smooth } from '../math'
import type { Look, Shot } from '../types'

const look: Look = {
  sky: [0x2a2178, 0x8a3f9e, 0xff8f7a],
  horizon: 0.3,
  sunColor: 0xffffff,
  sun: [0, 0, 0],
  shade: 0x6a5cc0,
  ink: 0x1c1145,
  fogColor: 0xc26fae,
  fog: [38, 330, 0.75],
  light: [-0.45, 0.66, 0.6],
}

const BELL_X = -2.5
const RUNG = 0.19
const SWING = 10.6
const RING_SECONDS = 1.9
const PEAKS = [
  [-88, 46],
  [-14, 66],
  [66, 40],
  [128, 62],
]
const PARKED = [
  { x: 1.2, z: -4.6, paint: 0xffc21f },
  { x: 4.7, z: -5.0, paint: 0x35b3a4 },
  { x: 8.2, z: -4.7, paint: 0xffc21f },
  { x: 11.7, z: -5.1, paint: 0xffa3bd },
  { x: 15.2, z: -4.8, paint: 0xffc21f },
]

export function taxiShot(drawings: Drawings): Shot {
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(30, 1, 0.3, 1200)
  camera.layers.enable(1)
  const rnd = random(31)
  const ground = (x: number, z: number) =>
    (fbm(x * 0.05, z * 0.06) - 0.4) * 9 * smooth(-13, -46, z) - 0.02
  scene.add(
    land(
      ground,
      [-80, 90, -120, 24.05],
      [170, 129],
      { color: 0x9a7fd6, second: 0x2c7488, detail: 'ground', detailScale: 0.5 },
      (_, z) => 0.05 + smooth(-9.5, -11.5, z) * 0.95,
    ),
  )
  const dashes = Array.from({ length: 16 }, (_, i) =>
    matrix([-26 + i * 4, 0.05, 4.1]),
  )
  const road = inkMesh(block([190, 0.04, 3], [5, 0.01, 4.1]), {
    color: 0x4a3d94,
    id: 140,
    hatch: 0,
    detail: 'ground',
    detailScale: 0.5,
  })
  scene.add(road)
  scene.add(
    inkInstances(block([1.9, 0.02, 0.2], [0, 0, 0]), dashes, {
      color: 0xfff3d6,
      flat: true,
      id: 150,
    }),
  )
  const h = (x: number, z: number) =>
    ridged(x * 0.012 + 3, z * 0.012 + 2, 6) *
      (26 +
        PEAKS.reduce(
          (sum, [at, size]) => sum + size * Math.exp(-(((x - at) / 34) ** 2)),
          0,
        )) *
      smooth(-90, -230, z) -
    5
  scene.add(
    land(
      h,
      [-260, 280, -340, -100],
      [210, 90],
      { color: 0xffc4b8, second: 0x5b48b0, detail: 'rock', detailScale: 8 },
      (x, z) => smooth(44, 26, h(x, z)),
    ),
  )
  scene.add(shelter(), town(rnd), signboard())

  const trees = Array.from({ length: 120 }, () => {
    const x = lerp(-60, 70, rnd())
    const z = -26 - rnd() * 60
    const s = 2.8 + rnd() * 2.6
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
      [0x2a6f8c, 0x34549e, 0x255f80],
    ),
  )
  const grass = Array.from({ length: 260 }, () => {
    const x = lerp(-24, 34, rnd())
    const z = 6 + rnd() * 2.2
    return matrix([x, 0, z], 0.24 + rnd() * 0.36, [0, rnd() * 6, 0])
  })
  scene.add(
    inkInstances(
      tuft(3),
      grass,
      { flat: true, fine: true, sway: 0.08 },
      [0x2c7488, 0x3c9490],
    ),
  )
  const stones = Array.from({ length: 14 }, (_, i) =>
    matrix([-22 + i * 4 + rnd(), 0, 6 + rnd() * 0.6], 0.16 + rnd() * 0.2),
  )
  scene.add(inkInstances(boulder(4), stones, { color: 0x9a8be0, id: 660 }))
  const banks: Bank[] = Array.from({ length: 8 }, (_, i) => ({
    x: -92 + i * 27 + rnd() * 8,
    y: 34 + rnd() * 16,
    z: -150,
    size: 10 + rnd() * 6,
    spread: 22 + rnd() * 8,
  }))
  const sky = clouds(banks, 52, { color: 0xf7a6b4 })
  scene.add(sky)

  const bell = post(scene)
  const waves = [0.62, 0.92, 1.22].map((radius, i) => {
    const wave = inkMesh(soundWave(radius), {
      color: 0xfff3d6,
      flat: true,
      fog: 0,
      id: 1500 + i * 8,
    })
    wave.position.copy(bell.position).setZ(0.1)
    scene.add(wave)
    return wave
  })
  const parked = PARKED.map(({ x, z, paint }, i) => {
    const cab = new Cab(paint, 700 + i * 70)
    cab.object.position.set(x, 0, z)
    cab.object.rotation.y = -Math.PI / 2 + 0.42
    scene.add(cab.object)
    return cab
  })
  const first = new Cab(0xffc21f, 1090)
  scene.add(first.object)
  const runner = new Runner(drawings)
  runner.attach(scene)
  const shadow = { center: new THREE.Vector3(3, 1, -2), size: 15 }

  let ringing = false
  let rungAt = 0
  let seenAt = 0
  let strikes = 0

  const subject = new THREE.Box3()

  return {
    scene,
    camera,
    look,
    subject,
    shadow,
    update(m) {
      const p = m.progress
      const pulled = p > RUNG && p < 0.72
      if (pulled && (!ringing || m.time - seenAt > 0.5)) {
        rungAt = m.time
        strikes = 0
      }
      ringing = pulled
      seenAt = m.time
      const since = m.time - rungAt
      const loud = ringing && since < RING_SECONDS
      bell.rotation.z = ringing
        ? -Math.cos(since * SWING) * 0.42 * Math.exp(-since * 1.1)
        : 0
      waves.forEach(
        (wave, i) =>
          (wave.visible = loud && Math.floor(since * 7.75 + 3) % 4 > i),
      )
      if (loud && (since * SWING) / Math.PI >= strikes) {
        strikes++
        cue('bell')
      }
      first.light(p > RUNG + 0.02)
      parked.forEach((cab, i) => cab.light(p > RUNG + 0.05 + i * 0.03))
      const drive = smooth(0.5, 0.86, p) * 19
      first.object.position.set(7.4 + drive, 0, 0.7)
      first.roll(drive)
      const x =
        p < 0.55
          ? lerp(-9, BELL_X - 0.75, smooth(0, RUNG, p))
          : lerp(BELL_X - 0.75, 11, (p - 0.55) / 0.45)
      runner.pose = p > RUNG - 0.02 && p < 0.55 ? 'ring' : 'auto'
      runner.place(x, 0, 0.35, 0, m)
      around(subject, runner.object)
      const tall = m.aspect < 1
      const pan =
        lerp(tall ? -1.1 : 0, 4.5, smooth(0.5, 1, p)) -
        (tall ? 0 : 1.7 * smooth(0.12, 0.26, p) * (1 - smooth(0.5, 0.8, p)))
      camera.fov = tall ? 42 : 30
      camera.position.set(
        lerp(-0.6, 1.6, smooth(0, 0.4, p)) + pan + m.pointer.x * 0.6,
        lerp(3.1, 4.1, smooth(0, 0.5, p)) + m.pointer.y * 0.4,
        tall ? lerp(25, 21, smooth(0.24, 0.4, p)) : 18,
      )
      camera.lookAt(1.7 + pan, tall ? 2.4 : 2.3, -2.4)
      shadow.center.set(3 + pan, 1, -2)
      sky.position.x = Math.sin(m.time * 0.05) * 5
    },
  }
}

function post(scene: THREE.Scene) {
  scene.add(
    inkMesh(
      assemble([
        {
          geometry: block([0.2, 3.5, 0.2], [BELL_X + 0.95, 1.75, -0.1]),
          color: 0x8a4a7a,
        },
        {
          geometry: block([1.4, 0.16, 0.18], [BELL_X + 0.42, 3.36, -0.1]),
          color: 0x8a4a7a,
        },
        {
          geometry: block(
            [0.1, 0.8, 0.12],
            [BELL_X + 0.66, 3.08, -0.1],
            [0, 0, 0.8],
          ),
          color: 0x8a4a7a,
        },
        {
          geometry: block([0.6, 0.24, 0.6], [BELL_X + 0.95, 0.1, -0.1]),
          color: 0xfff3d6,
        },
      ]),
      { id: 560 },
    ),
  )
  const profile = [
    [0.02, 0],
    [0.14, -0.02],
    [0.22, -0.14],
    [0.26, -0.42],
    [0.42, -0.66],
    [0.44, -0.72],
    [0.02, -0.72],
  ].map(([x, y]) => new THREE.Vector2(x, y))
  const bell = new THREE.Group()
  bell.add(
    inkMesh(
      assemble([
        {
          geometry: new THREE.LatheGeometry([...profile].reverse(), 26),
          color: 0xffc21f,
        },
        {
          geometry: new THREE.SphereGeometry(0.1, 12, 8).translate(0, -0.8, 0),
          color: 0x3b3a7c,
        },
        {
          geometry: block([0.08, 0.9, 0.08], [0, -1.24, 0]),
          color: 0xfff3d6,
        },
      ]),
      { id: 580, hatch: 0.5, side: THREE.DoubleSide },
    ),
  )
  bell.position.set(BELL_X, 3.28, -0.1)
  scene.add(bell)
  return bell
}

function soundWave(radius: number) {
  const arc = (from: number) =>
    new THREE.RingGeometry(radius, radius + 0.09, 18, 1, from, 0.9)
  return assemble([
    {
      geometry: arc(-0.45).translate(0, -0.4, 0),
      color: 0xffffff,
    },
    {
      geometry: arc(Math.PI - 0.45).translate(0, -0.4, 0),
      color: 0xffffff,
    },
  ])
}

function shelter() {
  const width = 21
  const posts = [0, 1, 2, 3, 4, 5].map((i) => ({
    geometry: block([0.18, 3.1, 0.18], [-width / 2 + 0.6 + i * 3.96, 1.55, 0]),
    color: 0x8a4a7a,
  }))
  const stripes = Array.from({ length: 14 }, (_, i) => ({
    geometry: block(
      [width / 14, 0.14, 3.4],
      [-width / 2 + (i + 0.5) * (width / 14), 3.2, 0.2],
      [0.16, 0, 0],
    ),
    color: i % 2 ? 0xfff3d6 : 0x35b3a4,
  }))
  const mesh = inkMesh(assemble([...posts, ...stripes]), { id: 470 })
  mesh.position.set(8.4, 0, -8.2)
  return mesh
}

function signboard() {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 320
  const c = canvas.getContext('2d')!
  c.fillStyle = '#ffd94d'
  c.fillRect(0, 0, 1024, 320)
  c.fillStyle = '#231545'
  c.font = '190px "Yatra One"'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillText('Taxi stand', 512, 176)
  const texture = new THREE.CanvasTexture(canvas)
  texture.anisotropy = 8
  const group = new THREE.Group()
  const face = inkMesh(new THREE.PlaneGeometry(5, 1.56), {
    map: texture,
    flat: true,
    id: 520,
  })
  face.position.set(0, 0, 0.13)
  group.add(
    inkMesh(block([5.24, 1.8, 0.22], [0, 0, 0]), { color: 0x8a4a7a, id: 530 }),
    face,
  )
  group.position.set(3, 4.75, -7.2)
  group.rotation.z = 0.02
  return group
}

function town(rnd: () => number) {
  const walls = [0xfff3d6, 0xffc4c6, 0xffe39a, 0xb9dcf8]
  const roofs = [0x7d62c9, 0x35b3a4, 0xb2476b]
  const pieces = Array.from({ length: 13 }, (_, i) => {
    const x = -27 + i * 5 + rnd() * 1.4
    const z = -15 - rnd() * 7
    const width = 3.2 + rnd() * 1.2
    const height = 2.6 + rnd() * 2.2
    return [
      {
        geometry: block([width, height + 2, 3], [x, height / 2 - 1, z]),
        color: walls[i % walls.length],
      },
      {
        geometry: gable(width + 0.6, 1.3, 3.8, [x, height, z]),
        color: roofs[i % roofs.length],
      },
      ...[-0.8, 0.8].map((dx) => ({
        geometry: block([0.6, 0.8, 0.1], [x + dx, height - 0.9, z + 1.52]),
        color: rnd() < 0.8 ? 0xffd94d : 0x3b3a7c,
      })),
    ]
  }).flat()
  return inkMesh(assemble(pieces), {
    id: 380,
    detail: 'wall',
    detailScale: 0.7,
  })
}
