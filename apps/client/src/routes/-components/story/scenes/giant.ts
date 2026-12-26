import * as THREE from 'three'

import { cue } from '../../sound/cues'
import { type Drawings, Runner } from '../figures'
import { around } from '../framing'
import { inkInstances, inkMaterial, inkMesh } from '../ink-material'
import { type Bank, block, blossom, clouds, deodar, land, matrix } from '../kit'
import { fbm, lerp, random, ridged, smooth } from '../math'
import type { Look, Shot } from '../types'

const look: Look = {
  sky: [0x6a5fd0, 0xf29ac0, 0xffe6b0],
  horizon: 0.18,
  sunColor: 0xfff6d0,
  sun: [0.7, 0.52, 0.12],
  shade: 0x7a74c8,
  ink: 0x201246,
  fogColor: 0xffcfc0,
  fog: [45, 460, 0.75],
  light: [0.55, 0.62, 0.56],
}

export function giantShot(drawings: Drawings): Shot {
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(32, 1, 0.3, 1500)
  camera.layers.enable(1)
  const rnd = random(8)
  const meadow = (x: number, z: number) =>
    (fbm(x * 0.05, z * 0.05) - 0.5) * 3 * smooth(8, 26, Math.hypot(x, z)) - 0.2
  scene.add(
    land(
      meadow,
      [-90, 90, -110, 34],
      [140, 120],
      { color: 0x5fbf6a, second: 0x36a07c, detail: 'ground', detailScale: 0.7 },
      (x, z) => fbm(x * 0.05 + 3, z * 0.05) * 1.1,
    ),
  )
  const h = (x: number, z: number) =>
    ridged(x * 0.008 + 1, z * 0.008 + 7, 6) * 118 * smooth(-60, -240, z) - 6
  scene.add(
    land(
      h,
      [-330, 330, -380, -80],
      [190, 100],
      { color: 0xfff4e2, second: 0x7d6fd0, detail: 'rock', detailScale: 9 },
      (x, z) => smooth(74, 34, h(x, z)),
    ),
  )

  const skin = inkMaterial({
    detail: 'leaf',
    detailScale: 1.6,
    id: 200,
    hatch: 0.9,
  })
  skin.defines.HAS_TINT = ''
  const body = new THREE.Mesh(new THREE.BufferGeometry(), skin)
  const headSkin = inkMaterial({ id: 260, hatch: 0.9 })
  headSkin.defines.HAS_TINT = ''
  const head = new THREE.Group()
  const face = new THREE.Mesh(new THREE.BufferGeometry(), headSkin)
  head.add(face)
  head.position.set(0, 13.3, -0.2)
  const eyes = [1, -1].map((s) => {
    const eye = new THREE.Group()
    const white = inkMesh(new THREE.SphereGeometry(0.46, 20, 14), {
      color: 0xfffaf0,
      id: 1300,
      hatch: 0,
    })
    const pupil = inkMesh(new THREE.SphereGeometry(0.23, 16, 10), {
      color: 0x231545,
      id: 1310,
      hatch: 0,
      flat: true,
    })
    pupil.position.z = 0.33
    const lid = inkMesh(
      new THREE.SphereGeometry(0.52, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2),
      { color: 0x24877c, id: 1320, hatch: 0, side: THREE.DoubleSide },
    )
    const ball = new THREE.Group()
    ball.add(white, pupil)
    eye.add(ball, lid)
    eye.position.set(s * 1.12, -0.05, 2.12)
    head.add(eye)
    return { ball, lid }
  })
  scene.add(body, head)

  const trees: THREE.Matrix4[] = []
  for (let i = 0; i < 260; i++) {
    const x = (rnd() - 0.5) * 130
    const z = -12 - rnd() * 60
    if (Math.abs(x) < 11 && z > -16) continue
    const s = 2.4 + rnd() * 2.4
    trees.push(
      matrix([x, meadow(x, z) - 0.3, z], [s, s * 1.5, s], [0, rnd() * 6, 0]),
    )
  }
  for (const [x, y, z] of [
    [-4.6, 11.0, -1.4],
    [-5.3, 10.6, -1.0],
    [-5.0, 10.6, -2.2],
    [4.8, 10.9, -1.5],
    [5.4, 10.4, -0.9],
    [-4.0, 11.5, -2.4],
    [4.2, 11.5, -2.3],
  ])
    trees.push(
      matrix([x, y - 0.2, z], [1.15, 1.7, 1.15], [0, rnd() * 6, -x * 0.03]),
    )
  scene.add(
    inkInstances(
      deodar(7),
      trees,
      { id: 640, detail: 'leaf', detailScale: 0.6, sway: 0.008 },
      [0x178a78, 0x2a9d74, 0x135a72, 0x0f6e6e],
    ),
  )
  const flowers = Array.from({ length: 420 }, () => {
    const x = (rnd() - 0.5) * 60
    const z = 5 + rnd() * 20
    return matrix([x, meadow(x, z) + 0.12, z], 0.1 + rnd() * 0.12, [
      0.8,
      rnd() * 6,
      0,
    ])
  })
  scene.add(
    inkInstances(
      blossom(),
      flowers,
      { fine: true, hatch: 0 },
      [0xff4f6d, 0xffffff, 0xffcf4a, 0xffa0c0],
    ),
  )
  const banks: Bank[] = [
    { x: -44, y: 21, z: -70, size: 11, spread: 24 },
    { x: 40, y: 27, z: -80, size: 13, spread: 28 },
    { x: -22, y: 2, z: -44, size: 6, spread: 22 },
    { x: 30, y: 2, z: -40, size: 6, spread: 20 },
  ]
  const sky = clouds(banks, 41, { color: 0xfff6ee })
  scene.add(sky)

  const script = Array.from({ length: 22 }, (_, i) => {
    const s = i % 2 ? 1 : -1
    const z = 4.35 + Math.floor(i / 2) * 0.19
    const w = i > 19 ? 0.5 : 0.85 + rnd() * 0.2
    const x = 0.42 + w
    return matrix([s * x, 5.76 + x * 0.203, z], [w, 1, 1], [0, 0, s * 0.2])
  })
  scene.add(
    inkInstances(block([2, 0.03, 0.05], [0, 0, 0]), script, {
      color: 0x8f7fd6,
      flat: true,
      fine: true,
    }),
  )
  const runner = new Runner(drawings)
  runner.object.scale.setScalar(0.82)
  runner.attach(scene)
  const gaze = new THREE.Vector3()
  const crown = new THREE.Vector3(0, 16.2, 1)
  const book = new THREE.Vector3(0, 5, 5)
  let rising = true

  const subject = new THREE.Box3()

  return {
    scene,
    camera,
    look,
    subject,
    shadow: { center: new THREE.Vector3(0, 7, 0), size: 19 },
    update(m) {
      const p = m.progress
      body.geometry = drawings.get('giant')?.geometry ?? body.geometry
      face.geometry = drawings.get('giantHead')?.geometry ?? face.geometry
      const x = lerp(2.75, 0.75, smooth(0.05, 0.4, p))
      runner.place(x, 5.73 + Math.abs(x) * 0.2, 5.4, Math.PI, m)
      around(subject, runner.object).expandByPoint(crown).expandByPoint(book)
      const breath = Math.sin(m.time * 1.1) * 0.09
      head.position.y = 13.3 + breath
      const inhaling = Math.cos(m.time * 1.1) > 0
      if (inhaling && !rising) cue('breath')
      rising = inhaling
      body.scale.y = 1 + breath * 0.006
      const listening = smooth(0.02, 0.3, p)
      head.rotation.set(
        lerp(0.1, 0.36, listening) - m.pointer.y * 0.06,
        m.pointer.x * 0.24,
        Math.sin(m.time * 0.5) * 0.03,
      )
      const blink = m.time % 4.3 < 0.14 ? 1 : 0
      gaze.set(m.pointer.x * 0.4 + 0.06, 0.34 - m.pointer.y * 0.25, 0)
      for (const { ball, lid } of eyes) {
        ball.rotation.set(gaze.y, gaze.x, 0)
        lid.rotation.x = lerp(lerp(0.5, 0.12, listening), 1.5, blink)
      }
      const tall = m.aspect < 1
      camera.fov = tall ? 42 : 32
      camera.position.set(
        lerp(9, -5, p) + m.pointer.x,
        lerp(7.2, 10.5, p) + m.pointer.y * 0.6,
        lerp(21, 37, smooth(0, 0.7, p)),
      )
      camera.lookAt(0, lerp(8.6, 8.8, p), 1.5)
      sky.position.x = Math.sin(m.time * 0.06) * 4
    },
  }
}
