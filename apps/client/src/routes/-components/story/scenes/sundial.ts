import * as THREE from 'three'

import { type Drawings, Runner } from '../figures'
import { around } from '../framing'
import { inkInstances, inkMesh } from '../ink-material'
import { block, clouds, land, matrix } from '../kit'
import { clamp, fbm, lerp, random, smooth } from '../math'
import type { Look, Shot } from '../types'

const PINK = 0xff9b84
const CREAM = 0xfff1d6
const RISE = 13
const RUN = 21

const wedge = (width: number) => {
  const shape = new THREE.Shape()
  shape.moveTo(0, 0)
  shape.lineTo(RUN, 0)
  shape.lineTo(RUN, RISE)
  shape.closePath()
  for (const [x, w, h] of [
    [14.2, 2.1, 4.2],
    [18, 2.1, 6.4],
    [10.6, 1.8, 2.4],
  ]) {
    const hole = new THREE.Path()
    hole.moveTo(x - w / 2, 0.6)
    hole.lineTo(x + w / 2, 0.6)
    hole.lineTo(x + w / 2, h)
    hole.absarc(x, h, w / 2, 0, Math.PI, false)
    hole.closePath()
    shape.holes.push(hole)
  }
  return new THREE.ExtrudeGeometry(shape, {
    depth: width,
    bevelEnabled: false,
    curveSegments: 18,
  }).translate(-RUN / 2, 0, -width / 2)
}

const quadrant = (inner: number, outer: number, depth: number) => {
  const shape = new THREE.Shape()
  shape.absarc(0, 0, outer, Math.PI, Math.PI * 1.5, false)
  shape.absarc(0, 0, inner, Math.PI * 1.5, Math.PI, true)
  shape.closePath()
  return new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: false,
    curveSegments: 40,
  })
}

export function sundialShot(drawings: Drawings): Shot {
  const look: Look & { light: [number, number, number] } = {
    sky: [0x1c2f9c, 0x3f6fdc, 0xa9d4f5],
    horizon: 0.2,
    sunColor: 0xffe08a,
    sun: [0.84, 0.8, 0.055],
    shade: 0x9a6cc4,
    ink: 0x1c1250,
    fogColor: 0xc6e0f7,
    fog: [60, 420, 0.7],
    light: [-0.6, 0.6, 0.5],
  }
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(32, 1, 0.3, 1200)
  camera.layers.enable(1)
  const rnd = random(50)
  scene.add(
    land(
      (x, z) =>
        (fbm(x * 0.03, z * 0.03) - 0.5) * 6 * smooth(34, 70, Math.hypot(x, z)),
      [-130, 130, -170, 40],
      [90, 90],
      { color: 0xffcf8f, detail: 'ground', detailScale: 0.8 },
    ),
  )
  scene.add(
    inkMesh(
      new THREE.CylinderGeometry(33, 33.5, 0.5, 90).translate(0, 0.1, 0),
      { color: 0xffe3bd, detail: 'ground', detailScale: 0.7 },
    ),
  )

  const ramp = inkMesh(wedge(3.4), {
    color: PINK,
    detail: 'wall',
    detailScale: 0.9,
    hatch: 0.8,
  })
  ramp.position.set(0, 0.35, -2)
  scene.add(ramp)
  const stairs = Array.from({ length: 46 }, (_, i) => {
    const t = (i + 0.5) / 46
    return matrix([-RUN / 2 + t * RUN, 0.38 + t * RISE, -2])
  })
  scene.add(
    inkInstances(
      block([RUN / 46 + 0.02, RISE / 46 + 0.05, 1.9], [0, 0, 0]),
      stairs,
      { color: CREAM, id: 300, hatch: 0 },
    ),
  )
  for (const z of [-3.45, -0.55])
    scene.add(
      inkMesh(
        block(
          [Math.hypot(RUN, RISE), 0.42, 0.5],
          [0, RISE / 2 + 0.62, z],
          [0, 0, Math.atan2(RISE, RUN)],
        ),
        { color: CREAM, hatch: 0 },
      ),
    )
  const kiosk = [
    block([4, 0.4, 4], [RUN / 2 + 1.7, RISE + 0.3, -2]),
    block([4, RISE, 3.4], [RUN / 2 + 1.7, RISE / 2, -2]),
  ]
  kiosk.forEach((g, i) =>
    scene.add(inkMesh(g, { color: i ? PINK : CREAM, detail: 'wall' })),
  )
  const posts = [
    [-1.4, -1.4],
    [1.4, -1.4],
    [-1.4, 1.4],
    [1.4, 1.4],
  ].map(([x, z]) => matrix([RUN / 2 + 1.7 + x, RISE + 0.5, -2 + z]))
  scene.add(
    inkInstances(
      new THREE.CylinderGeometry(0.17, 0.2, 2.5, 10).translate(0, 1.25, 0),
      posts,
      { color: CREAM, id: 340 },
    ),
  )
  const dome = new THREE.LatheGeometry(
    [
      [2.5, 0],
      [2.5, 0.3],
      [2.0, 0.4],
      [1.95, 1.0],
      [1.4, 1.7],
      [0.5, 2.15],
      [0.12, 2.5],
      [0.2, 2.75],
      [0.02, 3.3],
    ].map(([a, b]) => new THREE.Vector2(a, b)),
    26,
  )
  const cap = inkMesh(dome, { color: 0xffb51f, hatch: 0.7 })
  cap.position.set(RUN / 2 + 1.7, RISE + 2.95, -2)
  scene.add(cap)

  const arc = quadrant(8.4, 9.6, 3)
  for (const s of [1, -1]) {
    const dial = new THREE.Group()
    const face = inkMesh(arc, {
      color: CREAM,
      detail: 'wall',
      hatch: 0.6,
      side: THREE.DoubleSide,
    })
    const marks = Array.from({ length: 31 }, (_, i) => {
      const a = Math.PI + ((i + 0.5) / 31) * (Math.PI / 2)
      const major = i % 5 === 0
      return matrix(
        [Math.cos(a) * 8.37, Math.sin(a) * 8.37, major ? 1.5 : 0.75],
        [1, 1, major ? 2.7 : 1.1],
        [0, 0, a],
      )
    })
    dial.add(
      face,
      inkInstances(block([0.1, 0.1, 1], [0, 0, 0]), marks, {
        color: s > 0 ? 0xe8372c : 0x2f55c4,
        id: 420 + s * 30,
        hatch: 0,
        flat: true,
      }),
    )
    dial.rotation.set(0, s > 0 ? Math.PI / 2 : -Math.PI / 2, 0)
    dial.position.set(s > 0 ? -1.5 : 1.5, 9.9, s > 0 ? 0 : -4)
    scene.add(dial)
    const pier = inkMesh(
      block([3.6, 9.9, 0.7], [0, 4.95, s > 0 ? 9.95 : -13.95]),
      { color: PINK, detail: 'wall' },
    )
    scene.add(pier)
  }
  const drum = new THREE.LatheGeometry(
    [
      [0, 0.7],
      [3.2, 0.7],
      [4.4, 2.4],
      [5.2, 2.4],
      [5.2, 0],
    ].map(([a, b]) => new THREE.Vector2(a, b)),
    48,
  )
  const basins = [
    [-20, -9, 1, 0x8fd6e8],
    [-15, 8, 0.72, 0xffcf4a],
    [24, 5.5, 0.85, 0xc9b8f0],
    [23, -14, 1.1, 0x8fd6e8],
  ].map(([x, z, s, color]) => {
    const mesh = inkMesh(drum, {
      color,
      side: THREE.DoubleSide,
      detail: 'wall',
    })
    mesh.position.set(x, 0.3, z)
    mesh.scale.setScalar(s)
    const rod = inkMesh(
      new THREE.CylinderGeometry(0.1, 0.13, 6.5 * s, 8)
        .rotateZ(-0.5)
        .translate(1.2 * s, 3.4 * s, 0),
      { color: 0xe8372c },
    )
    rod.position.set(x, 0.3, z)
    return [mesh, rod]
  })
  scene.add(...basins.flat())
  const arcades = Array.from({ length: 26 }, (_, i) => {
    const a = Math.PI * (0.98 + (i / 25) * 1.04)
    return matrix([Math.cos(a) * 44, 0, Math.sin(a) * 44 - 4], 1, [
      0,
      -a + Math.PI / 2,
      0,
    ])
  })
  const arch = new THREE.Shape()
  arch.moveTo(-2.75, 0)
  arch.lineTo(2.75, 0)
  arch.lineTo(2.75, 6.8)
  arch.lineTo(-2.75, 6.8)
  arch.closePath()
  const gap = new THREE.Path()
  gap.moveTo(-1.6, 0.2)
  gap.lineTo(1.6, 0.2)
  gap.lineTo(1.6, 3.4)
  gap.quadraticCurveTo(1.5, 5, 0, 5.6)
  gap.quadraticCurveTo(-1.5, 5, -1.6, 3.4)
  gap.closePath()
  arch.holes.push(gap)
  scene.add(
    inkInstances(
      new THREE.ExtrudeGeometry(arch, {
        depth: 2.4,
        bevelEnabled: false,
        curveSegments: 12,
      }),
      arcades,
      { color: 0xffb39c, detail: 'wall', id: 600, hatch: 0.6 },
    ),
  )
  scene.add(
    clouds(
      Array.from({ length: 7 }, (_, i) => ({
        x: -120 + i * 42 + rnd() * 14,
        y: 16 + rnd() * 26,
        z: -130 - rnd() * 30,
        size: 11 + rnd() * 9,
        spread: 20 + rnd() * 12,
      })),
      66,
      { color: 0xffffff },
    ),
  )

  const runner = new Runner(drawings)
  runner.attach(scene)

  const subject = new THREE.Box3()

  return {
    scene,
    camera,
    look,
    subject,
    shadow: { center: new THREE.Vector3(0, 5, 0), size: 32 },
    update(m) {
      const p = m.progress
      const tall = m.aspect < 1
      const hour =
        lerp(-1.05, tall ? 0.3 : 1.0, smooth(0, 1, p)) + m.pointer.x * 0.12
      look.light[0] = Math.sin(hour) * 1.0
      look.light[1] = 0.42 + Math.cos(hour) * 0.4
      look.light[2] = 0.52
      const t = clamp(smooth(0.02, 0.8, p) * 0.94 + 0.03)
      const x = -RUN / 2 + t * RUN
      runner.place(x, 0.6 + t * RISE, -2, 0, m)
      around(subject, runner.object).max.y += 1.2
      const back = smooth(0, 0.8, p) * (tall ? 0.55 : 1)
      camera.fov = tall ? 44 : 32
      camera.position.set(
        lerp(-21, -27, p) + m.pointer.x,
        lerp(5, 25, back) + m.pointer.y * 0.6,
        lerp(21, 40, back),
      )
      camera.lookAt(lerp(-4, 1.5, p), lerp(5, 6.6, p), -1)
    },
  }
}
