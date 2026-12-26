import * as THREE from 'three'

import { type Drawings, Runner } from '../figures'
import { around } from '../framing'
import { inkInstances, inkMesh } from '../ink-material'
import { assemble, block, land, matrix } from '../kit'
import { fbm, lerp, random, smooth } from '../math'
import type { Look, Shot } from '../types'

const look: Look = {
  sky: [0xffd34d, 0xffe48a, 0xfff6cf],
  horizon: 0.72,
  sunColor: 0xffffff,
  sun: [0, 0, 0],
  shade: 0x9a80cf,
  ink: 0x2a1450,
  fogColor: 0xfff0b8,
  fog: [70, 330, 0.85],
  light: [-0.6, 0.66, 0.34],
}

const bank = (x: number) => Math.sin(x * 0.035) * 6
const HALF = 13
const BRIDGES = [-34, -4, 27, 62]

export function riverShot(drawings: Drawings): Shot {
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(30, 1, 0.5, 1200)
  camera.layers.enable(1)
  const rnd = random(2027)
  const shore = (x: number, z: number) => {
    const d = Math.abs(z - bank(x)) - HALF
    return (
      -0.9 +
      smooth(-1.4, 0.8, d) * 1.1 +
      smooth(60, 170, d) * 30 * fbm(x * 0.02, z * 0.02)
    )
  }
  scene.add(
    land(
      shore,
      [-150, 170, -220, 60],
      [230, 230],
      { color: 0xffd9a0, second: 0x6cc08a, detail: 'ground', detailScale: 1 },
      (x, z) =>
        smooth(34, 74, Math.abs(z - bank(x)) + fbm(x * 0.04, z * 0.04) * 20) *
        0.9,
    ),
  )
  const water = inkMesh(
    new THREE.PlaneGeometry(330, 60, 1, 1).rotateX(-Math.PI / 2),
    {
      color: 0x25b4b8,
      second: 0x7fe0d0,
      detail: 'water',
      detailScale: 1.6,
      id: 90,
      hatch: 0,
    },
  )
  water.position.y = -0.25
  scene.add(water)

  const tents: THREE.Matrix4[][] = [[], []]
  for (let i = 0; i < 2600 && tents[0].length + tents[1].length < 760; i++) {
    const cx = Math.round(((rnd() - 0.5) * 220) / 4.6) * 4.6
    const side = rnd() < 0.72 ? -1 : 1
    const row = Math.floor(rnd() * (side < 0 ? 17 : 5))
    const z = bank(cx) + side * (HALF + 5 + row * 4.4)
    if (
      BRIDGES.some((b) => Math.abs(b - cx) < 3.4) ||
      (side > 0 && Math.abs(cx - 3) < 20)
    )
      continue
    if (
      tents[0]
        .concat(tents[1])
        .some((t) => Math.hypot(t.elements[12] - cx, t.elements[14] - z) < 3)
    )
      continue
    tents[rnd() < 0.3 ? 0 : 1].push(
      matrix(
        [cx + (rnd() - 0.5) * 0.7, shore(cx, z), z],
        [1.35 + rnd() * 0.4, 1.3 + rnd() * 0.5, 1.35],
        [0, (rnd() - 0.5) * 0.25, 0],
      ),
    )
  }
  const pavilion = assemble([
    {
      geometry: new THREE.CylinderGeometry(1.2, 1.25, 0.9, 10).translate(
        0,
        0.45,
        0,
      ),
      color: 0xfff6e6,
    },
    {
      geometry: new THREE.ConeGeometry(1.5, 1.1, 10).translate(0, 1.42, 0),
      color: 0xffffff,
    },
    {
      geometry: new THREE.CylinderGeometry(0.03, 0.03, 0.9, 5).translate(
        0,
        2.3,
        0,
      ),
      color: 0x4a2a5a,
    },
  ])
  const prism = new THREE.CylinderGeometry(1.35, 1.35, 3, 3)
    .rotateX(Math.PI / 2)
    .rotateZ(Math.PI)
  prism.scale(1, 0.95, 1).translate(0, 0.62, 0)
  const ridgeTent = assemble([
    { geometry: prism, color: 0xffffff },
    { geometry: block([0.7, 1.1, 0.06], [0, 0.5, 1.5]), color: 0x4a2a5a },
  ])
  scene.add(
    inkInstances(
      pavilion,
      tents[0],
      { id: 120, hatch: 0.5 },
      [0xff8a2b, 0xffffff, 0xe8372c],
    ),
  )
  scene.add(
    inkInstances(
      ridgeTent,
      tents[1],
      { id: 320, hatch: 0.5 },
      [0xffffff, 0xffffff, 0xffb51f, 0xffe0e0, 0xff7a59, 0xf6a5c8],
    ),
  )

  const poles: THREE.Matrix4[] = []
  for (let i = 0; i < 90; i++) {
    const x = (rnd() - 0.5) * 200
    const z = bank(x) + (rnd() < 0.7 ? -1 : 1) * (HALF + 1.5 + rnd() * 40)
    poles.push(matrix([x, shore(x, z), z], 1 + rnd() * 0.5))
  }
  const pennant = new THREE.Shape()
  pennant.moveTo(0, 0)
  pennant.lineTo(1.5, -0.4)
  pennant.lineTo(0, -0.9)
  const flags = assemble([
    {
      geometry: new THREE.CylinderGeometry(0.045, 0.06, 5.4, 5).translate(
        0,
        2.7,
        0,
      ),
      color: 0x6b3b6a,
    },
    {
      geometry: new THREE.ShapeGeometry(pennant).translate(0, 5.35, 0),
      color: 0xffffff,
    },
  ])
  scene.add(
    inkInstances(
      flags,
      poles,
      { id: 520, hatch: 0, side: THREE.DoubleSide, sway: 0.012 },
      [0xff8a2b, 0xe8372c, 0xffcf4a],
    ),
  )

  const spire = new THREE.LatheGeometry(
    [
      [1.9, 0],
      [1.9, 2.4],
      [2.2, 2.5],
      [2.2, 2.8],
      [1.75, 2.9],
      [1.72, 4],
      [1.5, 5.4],
      [1.1, 6.8],
      [0.6, 7.8],
      [0.62, 8],
      [0.8, 8.15],
      [0.62, 8.35],
      [0.2, 8.5],
      [0.24, 8.8],
      [0.03, 9.5],
    ].map(([a, b]) => new THREE.Vector2(a, b)),
    12,
  )
  const temples = [-52, -24, 12, 46, 82].flatMap((x, i) => {
    const z = bank(x) - HALF - 3.4
    return [
      matrix([x, 0, z], 1.15 + (i % 3) * 0.3),
      matrix([x + 4.8, 0, z - 0.4], 0.72),
      matrix([x - 4.6, 0, z - 0.2], 0.66),
    ]
  })
  scene.add(
    inkInstances(
      spire,
      temples,
      { id: 700, hatch: 0.8 },
      [0xffb3a0, 0xfff1dc, 0xffd98a, 0xf79a8b],
    ),
  )
  const steps = Array.from({ length: 5 }, (_, i) => i).flatMap((i) =>
    Array.from({ length: 60 }, (_, k) => {
      const x = -118 + k * 4
      return matrix([x, -0.5 + i * 0.22, bank(x) - HALF + 0.4 - i * 0.75], 1, [
        0,
        -Math.cos(x * 0.035) * 0.21,
        0,
      ])
    }),
  )
  scene.add(
    inkInstances(block([4.1, 0.5, 0.8], [0, 0, 0]), steps, {
      id: 800,
      color: 0xf7b6a2,
      hatch: 0,
    }),
  )

  const planks: THREE.Matrix4[] = []
  const drums: THREE.Matrix4[] = []
  for (const x of BRIDGES)
    for (let i = 0; i < 17; i++) {
      const z = bank(x) - HALF - 1 + i * 1.75
      planks.push(matrix([x, 0.32, z]))
      if (i % 2) drums.push(matrix([x, -0.12, z]))
    }
  const deck = assemble([
    { geometry: block([3, 0.14, 1.7], [0, 0, 0]), color: 0xf2b26b },
    { geometry: block([0.1, 0.1, 1.75], [1.42, 0.75, 0]), color: 0xffffff },
    { geometry: block([0.1, 0.1, 1.75], [-1.42, 0.75, 0]), color: 0xffffff },
    { geometry: block([0.09, 0.8, 0.09], [1.42, 0.38, 0]), color: 0xffffff },
    { geometry: block([0.09, 0.8, 0.09], [-1.42, 0.38, 0]), color: 0xffffff },
  ])
  scene.add(inkInstances(deck, planks, { id: 860, hatch: 0 }))
  scene.add(
    inkInstances(
      new THREE.CapsuleGeometry(0.42, 3.2, 4, 10).rotateZ(Math.PI / 2),
      drums,
      { id: 940, color: 0xc4304a, hatch: 0.4 },
    ),
  )

  const canopy = new THREE.ConeGeometry(0.72, 0.4, 9)
  const figure = assemble([
    { geometry: canopy.translate(0, 1.95, 0), color: 0xffffff },
    {
      geometry: new THREE.CapsuleGeometry(0.2, 0.75, 3, 7).translate(
        0,
        0.65,
        0,
      ),
      color: 0xf0e0ff,
    },
    {
      geometry: new THREE.SphereGeometry(0.16, 8, 6).translate(0, 1.4, 0),
      color: 0xa8623f,
    },
  ])
  const walkers = Array.from({ length: 340 }, (_, i) => ({
    bridge: BRIDGES[i % BRIDGES.length],
    lane: (rnd() < 0.5 ? -1 : 1) * (0.42 + rnd() * 0.55),
    at: rnd(),
    pace: 0.016 + rnd() * 0.01,
  })).filter((w, i) => w.bridge !== -4 || (w.lane < -0.6 && i % 3 === 0))
  const crowd = inkInstances(
    figure,
    walkers.map(() => matrix([0, 0, 0])),
    { id: 1020, hatch: 0 },
    [0xe8372c, 0xffcf4a, 0xffffff, 0x2f55c4, 0xff8a2b, 0xb02f6b, 0x178a78],
  )
  scene.add(crowd)

  const hull = new THREE.SphereGeometry(
    1,
    14,
    8,
    0,
    Math.PI * 2,
    Math.PI / 2,
    Math.PI / 2,
  ).scale(2.5, 0.75, 0.75)
  const boats = Array.from({ length: 13 }, () => ({
    x: (rnd() - 0.5) * 150,
    z: (rnd() - 0.5) * 17,
    pace: 0.4 + rnd() * 0.5,
  }))
  const boat = assemble([
    { geometry: hull, color: 0xffffff },
    {
      geometry: new THREE.CylinderGeometry(
        0.7,
        0.7,
        2,
        10,
        1,
        false,
        0,
        Math.PI,
      )
        .rotateX(Math.PI / 2)
        .rotateY(Math.PI / 2)
        .translate(0, 0.1, 0),
      color: 0xffe0a0,
    },
  ])
  const fleet = inkInstances(
    boat,
    boats.map(() => matrix([0, 0, 0])),
    { id: 1180, hatch: 0.4, side: THREE.DoubleSide },
    [0xe8372c, 0x2f55c4, 0xffb51f, 0x178a58],
  )
  scene.add(fleet)

  const runner = new Runner(drawings)
  runner.attach(scene)
  runner.object.scale.setScalar(1.35)
  const step = new THREE.Object3D()
  let lastTwo = -1

  const subject = new THREE.Box3()

  return {
    scene,
    camera,
    look,
    subject,
    shadow: { center: new THREE.Vector3(0, 0, -10), size: 58 },
    update(m) {
      const p = m.progress
      const z = lerp(11.5, -6, p) + bank(-4)
      runner.place(-3.5, 0.4, z, Math.PI / 2, m)
      around(subject, runner.object)
      const tall = m.aspect < 1
      const back = smooth(0, 0.8, p) * (tall ? 0.45 : 1)
      camera.fov = tall ? 42 : 30
      camera.position.set(
        lerp(5, 25, back) + m.pointer.x * 1.5,
        lerp(6, 37, back) + m.pointer.y,
        lerp(24, 50, back),
      )
      camera.lookAt(lerp(-4, 0, p), lerp(1.6, 0, p), lerp(4, -14, p))
      if (m.twos === lastTwo) return
      lastTwo = m.twos
      walkers.forEach((w, i) => {
        const t = (w.at + m.time * w.pace) % 1
        const way = w.lane > 0 ? 1 : -1
        step.position.set(
          w.bridge + w.lane,
          0.38 + Math.abs(Math.sin(m.time * 5 + i)) * 0.07,
          bank(w.bridge) + way * lerp(-HALF - 2, HALF + 2, t),
        )
        step.rotation.set(0, i, Math.sin(m.time * 5 + i) * 0.05)
        const away = w.bridge === -4 ? Math.abs(step.position.z - z) : Infinity
        step.scale.setScalar(tall ? smooth(1, 2.4, away) : 1)
        step.updateMatrix()
        crowd.setMatrixAt(i, step.matrix)
      })
      crowd.instanceMatrix.needsUpdate = true
      step.scale.setScalar(1)
      boats.forEach((b, i) => {
        const x = ((b.x + m.time * b.pace + 80) % 160) - 80
        const near = BRIDGES.some((q) => Math.abs(q - x) < 3.5)
        step.position.set(
          x,
          near ? -30 : 0.06 + Math.sin(m.time * 1.3 + i) * 0.06,
          bank(x) + b.z,
        )
        step.rotation.set(
          Math.sin(m.time + i) * 0.05,
          -Math.cos(x * 0.035) * 0.21,
          0,
        )
        step.updateMatrix()
        fleet.setMatrixAt(i, step.matrix)
      })
      fleet.instanceMatrix.needsUpdate = true
    },
  }
}
