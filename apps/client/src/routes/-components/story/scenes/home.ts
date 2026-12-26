import * as THREE from 'three'

import { cue } from '../../sound/cues'
import { Dog, type Drawings, Runner } from '../figures'
import { around } from '../framing'
import { inkInstances, inkMesh } from '../ink-material'
import { type Bank, blossom, clouds, land, matrix, tuft } from '../kit'
import { fbm, lerp, random, smooth } from '../math'
import type { Look, Shot } from '../types'

const look: Look = {
  sky: [0x2aa6b8, 0x8fe0cc, 0xffefb0],
  horizon: 0.3,
  sunColor: 0xff5a45,
  sun: [0.5, 0.6, 0.27],
  shade: 0x8f82d2,
  ink: 0x231545,
  fogColor: 0xffeec0,
  fog: [30, 260, 0.8],
  light: [0.42, 0.55, 0.85],
}

export function homeShot(drawings: Drawings): Shot {
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(28, 1, 0.2, 900)
  camera.layers.enable(1)
  const rnd = random(99)
  const ground = (x: number, z: number) =>
    (fbm(x * 0.14, z * 0.14) - 0.5) * 0.9 * smooth(1.6, 5, Math.abs(x)) -
    smooth(-9, -17, z) * 2.4
  scene.add(
    land(
      ground,
      [-34, 34, -20, 12],
      [130, 70],
      { color: 0xffcf4a, second: 0x2fa58a, detail: 'ground', detailScale: 0.3 },
      (x) => 0.05 + smooth(1.3, 2.4, Math.abs(x)) * 0.95,
    ),
  )
  const water = inkMesh(
    new THREE.PlaneGeometry(420, 190).rotateX(-Math.PI / 2),
    {
      color: 0x5fd0c8,
      second: 0xffe9b0,
      detail: 'water',
      detailScale: 1.5,
      hatch: 0,
      id: 90,
    },
  )
  water.position.set(0, -1.5, -108)
  scene.add(water)
  const banks: Bank[] = Array.from({ length: 15 }, (_, i) => ({
    x: -84 + i * 12 + rnd() * 5,
    y: -1 + rnd() * 2,
    z: -150 - rnd() * 20,
    size: 9 + rnd() * 8,
    spread: 16,
  }))
  scene.add(clouds(banks, 71, { color: 0xfff3e2 }))
  const high = clouds(
    [
      { x: -34, y: 27, z: -110, size: 8, spread: 18 },
      { x: 37, y: 20, z: -120, size: 9, spread: 20 },
    ],
    73,
    { color: 0xffffff, id: 60 },
  )
  scene.add(high)
  const tufts: THREE.Matrix4[] = []
  const flowers: THREE.Matrix4[] = []
  for (let i = 0; i < 1500; i++) {
    const x = (rnd() < 0.5 ? -1 : 1) * (1.9 + rnd() * 13)
    const z = 7 - rnd() * 17
    if (i % 3)
      tufts.push(
        matrix([x, ground(x, z), z], 0.24 + rnd() * 0.42, [0, rnd() * 6, 0]),
      )
    else
      flowers.push(
        matrix([x, ground(x, z) + 0.26 + rnd() * 0.2, z], 0.08 + rnd() * 0.07, [
          0.8,
          rnd() * 6,
          0,
        ]),
      )
  }
  scene.add(
    inkInstances(
      tuft(5),
      tufts,
      { flat: true, fine: true, sway: 0.08 },
      [0x1f8a78, 0x3cb489, 0x57c48a],
    ),
  )
  scene.add(
    inkInstances(
      blossom(),
      flowers,
      { hatch: 0, fine: true },
      [0xff4f6d, 0xffffff, 0xffcf4a, 0xffa0c0],
    ),
  )

  const runner = new Runner(drawings)
  runner.wind.set(-1, 0.16, -0.35)
  runner.attach(scene)
  const dog = new Dog(drawings)
  scene.add(dog.mesh)
  const subject = new THREE.Box3()

  return {
    scene,
    camera,
    look,
    subject,
    shadow: { center: new THREE.Vector3(0, 1, 0), size: 12 },
    update(m) {
      const p = m.progress
      const arrive = smooth(0, 0.42, p)
      if (p > 0.42 && runner.pose === 'auto') {
        cue('letter')
        cue('arrive')
      }
      runner.pose = p > 0.42 ? 'give' : 'auto'
      runner.place(
        lerp(-0.7, 0, arrive),
        0.02,
        lerp(-8, 0.6, arrive),
        p > 0.42 ? -Math.PI / 2 + 0.42 : -Math.PI / 2,
        m,
      )
      dog.pose = p > 0.44 ? 'sit' : 'run'
      dog.place(
        lerp(1.4, m.aspect < 1 ? 0.72 : 1.02, arrive),
        0.02,
        lerp(-9.5, 0.75, arrive),
        p > 0.44 ? -Math.PI / 2 - 0.35 : -Math.PI / 2,
        m,
      )
      around(subject, runner.object).expandByPoint(dog.mesh.position)
      const tall = m.aspect < 1
      camera.fov = tall ? 36 : 28
      camera.position.set(
        m.pointer.x * 0.5,
        lerp(1.7, 1.5, p) + m.pointer.y * 0.2,
        lerp(9.4, 6.6, smooth(0.2, 0.9, p)),
      )
      camera.lookAt(0, lerp(2.0, 1.42, smooth(0.2, 0.9, p)), 0)
      high.position.x = Math.sin(m.time * 0.05) * 5
    },
  }
}
