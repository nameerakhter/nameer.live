import * as THREE from 'three'

import { cue } from '../../sound/cues'
import { type Drawings, Runner } from '../figures'
import { around } from '../framing'
import { inkInstances, inkMesh } from '../ink-material'
import { assemble, block, matrix } from '../kit'
import { lerp, smooth } from '../math'
import type { Look, Shot } from '../types'

const look: Look = {
  sky: [0x0c3f4a, 0x0f5560, 0x1a6e74],
  horizon: 0,
  sunColor: 0xffffff,
  sun: [0, 0, 0],
  shade: 0x6f78bc,
  ink: 0x0c1238,
  fogColor: 0x1a6e74,
  fog: [40, 95, 0.75],
  light: [-0.45, 0.6, 0.85],
}

const BALLS = 11
const ORBIT = 6.35
/** Turns the cracked ball to the bottom of the ring while the caption shows. */
const CRACKED_LOW = -0.45

const washer = (inner: number, outer: number, depth: number) => {
  const shape = new THREE.Shape().absarc(
    0,
    0,
    outer,
    0,
    Math.PI * 2,
    false,
  ) as THREE.Shape
  shape.holes.push(
    new THREE.Path().absarc(0, 0, inner, 0, Math.PI * 2, true) as THREE.Path,
  )
  return new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSize: 0.12,
    bevelThickness: 0.12,
    bevelSegments: 2,
    curveSegments: 90,
  }).translate(0, 0, -depth / 2)
}

const gear = (teeth: number, radius: number, color: number) => {
  const pieces = [
    { geometry: washer(radius * 0.72, radius, 1.2), color },
    {
      geometry: new THREE.CylinderGeometry(
        radius * 0.2,
        radius * 0.2,
        1.7,
        24,
      ).rotateX(Math.PI / 2),
      color: 0xffcf4a,
    },
    ...Array.from({ length: teeth }, (_, i) => ({
      geometry: block([0.85, 0.72, 1.1], [0, radius + 0.3, 0]).rotateZ(
        (i / teeth) * Math.PI * 2,
      ),
      color,
    })),
    ...Array.from({ length: 6 }, (_, i) => ({
      geometry: block(
        [0.55, radius * 0.62, 0.8],
        [0, radius * 0.45, 0],
      ).rotateZ((i / 6) * Math.PI * 2),
      color,
    })),
  ]
  return assemble(pieces)
}

export function millShot(drawings: Drawings): Shot {
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(32, 1, 0.3, 300)
  camera.layers.enable(1)
  const outer = inkMesh(washer(7.65, 9.1, 2.8), {
    color: 0xffb51f,
    hatch: 0.8,
    detail: 'wall',
    detailScale: 0.8,
  })
  const inner = inkMesh(washer(3.75, 5.05, 2.8), {
    color: 0xff7a4d,
    hatch: 0.8,
  })
  const treads = Array.from({ length: 30 }, (_, i) => {
    const a = (i / 30) * Math.PI * 2
    return matrix([Math.cos(a) * 3.72, Math.sin(a) * 3.72, 0], 1, [0, 0, a])
  })
  const tread = inkInstances(block([0.12, 0.13, 2.7], [0, 0, 0]), treads, {
    color: 0xffe0b0,
    id: 240,
    hatch: 0,
  })
  const bolts = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2
    return matrix([Math.cos(a) * 8.4, Math.sin(a) * 8.4, 1.55], 0.22, [
      Math.PI / 2,
      0,
      0,
    ])
  })
  const studs = inkInstances(new THREE.CylinderGeometry(1, 1, 0.8, 6), bolts, {
    color: 0xfff1d6,
    id: 280,
    hatch: 0,
  })
  const turning = new THREE.Group()
  turning.add(inner, tread)
  const machine = new THREE.Group()
  machine.add(outer, studs, turning)
  const sphere = new THREE.SphereGeometry(1.24, 40, 26)
  const balls = Array.from({ length: BALLS }, (_, i) => {
    const mesh = inkMesh(sphere, {
      color: i ? 0xd6ecf2 : 0xe8372c,
      id: 330 + i * 9,
      hatch: 0.9,
      detail: i ? 'none' : 'rock',
      detailScale: 0.14,
    })
    machine.add(mesh)
    return mesh
  })
  scene.add(machine)

  const wall = inkMesh(block([120, 60, 1], [0, 10, -12]), {
    color: 0x1a7680,
    detail: 'wall',
    detailScale: 1.6,
  })
  scene.add(wall)
  const beams = [
    ...[-22, -13.5, 13.5, 22].map((x) => matrix([x, 6, -10.8], [1.5, 46, 1.2])),
    ...[13, -9.6].map((y) => matrix([0, y, -10.4], [90, 1.4, 1.2])),
  ]
  scene.add(
    inkInstances(block([1, 1, 1], [0, 0, 0]), beams, {
      color: 0x7a4a8c,
      id: 480,
      detail: 'rock',
      detailScale: 0.8,
    }),
  )
  const gears = [
    {
      teeth: 26,
      r: 7.4,
      x: -15.4,
      y: 5.4,
      z: -6.5,
      color: 0x2f9d98,
      way: -0.7,
    },
    { teeth: 18, r: 5, x: 15.2, y: -3.6, z: -6.5, color: 0x5b6fd0, way: -1 },
    { teeth: 30, r: 8.6, x: 17.6, y: 10.8, z: -8, color: 0xb2476b, way: 0.6 },
    { teeth: 16, r: 4.4, x: -15, y: -7.4, z: -7, color: 0xd9854a, way: 1.1 },
  ].map((g, i) => {
    const mesh = inkMesh(gear(g.teeth, g.r, g.color), {
      id: 560 + i * 70,
      hatch: 0.8,
    })
    mesh.position.set(g.x, g.y, g.z)
    scene.add(mesh)
    return { mesh, way: g.way }
  })
  const floor = inkMesh(block([120, 3, 26], [0, -10.9, 0]), {
    color: 0x2a8f92,
    detail: 'rock',
    detailScale: 0.9,
  })
  scene.add(floor)
  scene.add(
    inkMesh(block([13, 2.4, 5], [0, -9.6, 0]), {
      color: 0x7a4a8c,
      detail: 'wall',
    }),
  )

  const waves = Array.from({ length: 4 }, (_, i) => {
    const mesh = inkMesh(new THREE.RingGeometry(0.965, 1, 60, 1, -0.55, 1.1), {
      color: 0xffe07a,
      flat: true,
      side: THREE.DoubleSide,
      fog: 0,
      id: 900 + i * 7,
    })
    mesh.layers.set(1)
    scene.add(mesh)
    return mesh
  })
  const runner = new Runner(drawings)
  runner.wind.set(-1, 0.05, 0.1)
  runner.attach(scene)
  let travelled = 0
  let knocked = 0

  const subject = new THREE.Box3()

  return {
    scene,
    camera,
    look,
    subject,
    shadow: { center: new THREE.Vector3(0, 0, -3), size: 21 },
    update(m) {
      const p = m.progress
      travelled += (0.35 + Math.min(4.2, Math.abs(m.speed) * 9)) * m.delta
      const turn = p * 7 + travelled * 0.32
      turning.rotation.z = -turn
      studs.rotation.z = Math.sin(m.time * 0.4) * 0.01
      const tall = m.aspect < 1
      const start = tall ? CRACKED_LOW : 0
      let fault = 0
      const knock = Math.floor(m.time / 0.75)
      if (knock !== knocked) cue('fault')
      knocked = knock
      balls.forEach((ball, i) => {
        const a = start - turn * 0.56 + (i / BALLS) * Math.PI * 2
        const hop = i ? 0 : Math.max(0, Math.sin(m.time * 23)) * 0.1
        ball.position.set(
          Math.cos(a) * (ORBIT + hop),
          Math.sin(a) * (ORBIT + hop),
          0,
        )
        ball.rotation.z = turn * 2.2 + i
        if (!i) fault = a
      })
      machine.position.set(
        Math.sin(m.time * 41) * 0.02,
        Math.sin(m.time * 47) * 0.025,
        0,
      )
      waves.forEach((wave, i) => {
        const t = (Math.floor(m.time * 12) / 12 / 1.5 + i / 4) % 1
        wave.position.set(Math.cos(fault) * 7.6, Math.sin(fault) * 7.6, 2.2)
        wave.rotation.z = fault
        wave.scale.setScalar(2.1 + t * 7)
        wave.visible = t < 0.82
      })
      gears.forEach(({ mesh, way }) => (mesh.rotation.z = turn * 0.22 * way))
      const rate = turn * 3.6
      runner.object.scale.setScalar(1.75)
      runner.treadmill(0.6, -3.62, 0, 0, m, rate)
      around(subject, runner.object)
      camera.fov = tall ? 48 : 32
      const out = smooth(0, 0.55, p)
      camera.position.set(
        lerp(1.5, -5, p) + m.pointer.x * 1.4,
        lerp(-2.2, 1.5, out) + m.pointer.y * 0.8,
        lerp(13, 37, out),
      )
      camera.lookAt(0, lerp(-1.6, 0, out), 0)
    },
  }
}
