import * as THREE from 'three'

import { cue } from '../../sound/cues'
import { BOUGHS } from '../creatures'
import { type Drawings, Runner } from '../figures'
import { around } from '../framing'
import { inkInstances, inkMaterial } from '../ink-material'
import { type Bank, blossom, boulder, clouds, land, matrix, tuft } from '../kit'
import { fbm, lerp, random, smooth } from '../math'
import type { Look, Shot } from '../types'

const look: Look = {
  sky: [0xff8fa8, 0xffc2a8, 0xfff2b8],
  horizon: 0.25,
  sunColor: 0xfffbe0,
  sun: [0.5, 0.56, 0.3],
  shade: 0x7f86d0,
  ink: 0x2a1448,
  fogColor: 0xffe0b0,
  fog: [30, 170, 0.75],
  light: [-0.5, 0.6, 0.85],
}

const ground = (x: number, z: number) =>
  (fbm(x * 0.09, z * 0.09) - 0.5) * 2.4 * smooth(3, 14, Math.abs(z - 6.5)) +
  smooth(-16, -70, z) * 9 * fbm(x * 0.03, z * 0.03 + 4)

export function treeShot(drawings: Drawings): Shot {
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(36, 1, 0.3, 900)
  camera.layers.enable(1)
  const rnd = random(31)
  scene.add(
    land(
      ground,
      [-70, 70, -90, 60],
      [150, 170],
      { color: 0xffcf4a, second: 0x4fae5a, detail: 'ground', detailScale: 0.4 },
      (_, z) => 0.1 + smooth(0.8, 2.1, Math.abs(z - 6.5)) * 0.9,
    ),
  )
  const trunk = new THREE.Mesh(
    new THREE.BufferGeometry(),
    inkMaterial({ detail: 'rock', detailScale: 0.55, id: 200, hatch: 0.9 }),
  )
  trunk.material.defines.HAS_TINT = ''
  scene.add(trunk)

  const canopy: Bank[] = []
  BOUGHS.forEach((b, i) => {
    canopy.push(
      { x: b[0], y: b[1] + 0.2, z: b[2], size: 4.6, spread: 5.4 },
      {
        x: b[0] * 1.08,
        y: b[1] + 1.9,
        z: b[2] - 1.6,
        size: 4,
        spread: 4.4 + (i % 2),
      },
    )
  })
  canopy.push(
    { x: 0, y: 13.2, z: 2.6, size: 5, spread: 7 },
    { x: -8, y: 12, z: -1, size: 4.4, spread: 5 },
    { x: 8.5, y: 12.4, z: 1, size: 4.4, spread: 5 },
  )
  const layers = [
    clouds(
      canopy.filter((_, i) => i % 3 === 0),
      6,
      { color: 0x1f9e6a, id: 330, shadeless: false },
      26,
    ),
    clouds(
      canopy.filter((_, i) => i % 3 === 1),
      9,
      { color: 0x57bf5b, id: 430, shadeless: false },
      26,
    ),
    clouds(
      canopy.filter((_, i) => i % 3 === 2),
      13,
      { color: 0x148a78, id: 530, shadeless: false },
      26,
    ),
  ]
  layers.forEach((l) => l.layers.set(0))
  scene.add(...layers)

  const woods: Bank[] = Array.from({ length: 46 }, (_, i) => {
    const z = -26 - (i % 23) * 2.6
    return {
      x: (rnd() - 0.5) * 150,
      y: ground(0, z) + 1.5 + rnd() * 5 - z * 0.03,
      z,
      size: 7 + rnd() * 6,
      spread: 10,
    }
  })
  scene.add(clouds(woods, 17, { color: 0x3aa886, id: 630 }, 16))

  const tufts: THREE.Matrix4[] = []
  const flowers: THREE.Matrix4[] = []
  const stones: THREE.Matrix4[] = []
  for (let i = 0; i < 1100; i++) {
    const x = (rnd() - 0.5) * 60
    const z = 8.6 - rnd() ** 1.4 * 26 + (i % 3 === 0 ? 5 : 0)
    if (Math.abs(z - 6.5) < 1.7) continue
    const p: [number, number, number] = [x, ground(x, z), z]
    if (i % 23 === 0)
      stones.push(matrix(p, 0.2 + rnd() * 0.5, [0, rnd() * 6, 0]))
    else if (i % 3 === 0)
      flowers.push(
        matrix([p[0], p[1] + 0.12, p[2]], 0.09 + rnd() * 0.06, [
          0.7,
          rnd() * 6,
          0,
        ]),
      )
    else tufts.push(matrix(p, 0.3 + rnd() * 0.4, [0, rnd() * 6, 0]))
  }
  scene.add(
    inkInstances(
      tuft(3),
      tufts,
      { fine: true, flat: true, sway: 0.05 },
      [0x1f8a5a, 0x2fa566, 0x148a78],
    ),
  )
  scene.add(
    inkInstances(
      blossom(),
      flowers,
      { fine: true, hatch: 0 },
      [0xff4f6d, 0xffffff, 0xc58cf0],
    ),
  )
  scene.add(inkInstances(boulder(8), stones, { id: 990, color: 0xd9c7e8 }))

  const material = inkMaterial({ id: 1200, flat: true })
  material.defines.HAS_TINT = ''
  const birds = Array.from({ length: 26 }, (_, i) => {
    const mesh = new THREE.Mesh(new THREE.BufferGeometry(), material)
    mesh.frustumCulled = false
    scene.add(mesh)
    const b = BOUGHS[i % BOUGHS.length]
    return {
      mesh,
      phase: rnd() * 6.28,
      radius: 7 + rnd() * 9,
      height: 6 + rnd() * 9,
      pace: 0.24 + rnd() * 0.2,
      perch: new THREE.Vector3(
        b[0] * (0.45 + rnd() * 0.4),
        b[1] * 0.74 + rnd() * 1.4,
        b[2] + 1.9 + rnd(),
      ),
      size: 1.25 + rnd() * 0.6,
    }
  })
  const runner = new Runner(drawings)
  runner.attach(scene)
  const target = new THREE.Vector3()
  const flown = new Set<number>()

  const subject = new THREE.Box3()

  return {
    scene,
    camera,
    look,
    subject,
    shadow: { center: new THREE.Vector3(0, 6, 0), size: 21 },
    update(m) {
      const p = m.progress
      const root = drawings.get('tree')
      if (root) trunk.geometry = root.geometry
      const x = lerp(-9, 4.8, smooth(0, 0.75, p))
      runner.place(x, ground(x, 6.5), 6.5, 0, m)
      around(subject, runner.object)
      const tall = m.aspect < 1
      camera.fov = tall ? 50 : 36
      camera.position.set(
        lerp(-5, 3, p) + m.pointer.x * 1.2,
        lerp(2, 5.4, p) + m.pointer.y * 0.5,
        lerp(25, 38, p),
      )
      camera.lookAt(lerp(-3, 1, p), lerp(6.4, 9.2, p), 0)
      const wake = smooth(0.12, 0.45, p)
      birds.forEach((b, i) => {
        const a = b.phase + m.time * b.pace
        const loose = smooth(
          i / birds.length,
          i / birds.length + 0.25,
          wake * 1.25,
        )
        target.set(
          Math.cos(a) * b.radius,
          b.height + Math.sin(a * 2.3) * 1.1,
          4.5 + Math.sin(a) * b.radius * 0.6,
        )
        b.mesh.position.lerpVectors(b.perch, target, loose)
        b.mesh.scale.setScalar(b.size)
        const flying = loose > 0.04
        if (flying && !flown.has(i)) cue('wings')
        if (flying) flown.add(i)
        else flown.delete(i)
        b.mesh.rotation.set(
          0,
          flying ? -a - Math.PI / 2 : i % 2 ? Math.PI : 0,
          0,
        )
        const drawing = drawings.get(
          flying ? `bird${(m.twos + i) % 4}` : 'birdsit',
        )
        if (drawing) b.mesh.geometry = drawing.geometry
      })
    },
  }
}
