import * as THREE from 'three'

import { cue } from '../../sound/cues'
import { Dog, type Drawings, Runner } from '../figures'
import { around } from '../framing'
import { inkInstances, inkMesh } from '../ink-material'
import {
  type Bank,
  block,
  blossom,
  clouds,
  deodar,
  land,
  matrix,
  tuft,
} from '../kit'
import { fbm, lerp, random, ridged, smooth } from '../math'
import type { Look, Shot } from '../types'

const look: Look = {
  sky: [0x8d7be0, 0xd6a6e8, 0xffe3cf],
  horizon: 0.42,
  sunColor: 0xfffbe0,
  sun: [0.3, 0.72, 0.07],
  shade: 0xa07fce,
  ink: 0x281550,
  fogColor: 0xffdcd0,
  fog: [40, 320, 0.8],
  light: [-0.55, 0.62, 0.56],
}

const STONE_GAP = 13
/** On upright screens the stones stand on a base, so the year is above the
 * runner's head and the scarf. */
const BASE = 1.5

function yearTexture(year: string) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 256
  const c = canvas.getContext('2d')!
  c.fillStyle = '#281550'
  c.font = '210px "Yatra One"'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillText(year, 256, 138)
  const texture = new THREE.CanvasTexture(canvas)
  texture.anisotropy = 8
  return texture
}

export function roadShot(drawings: Drawings, years: readonly string[]): Shot {
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(30, 1, 0.3, 1200)
  camera.layers.enable(1)
  const rnd = random(20)
  const from = -STONE_GAP * 1.6
  const to = STONE_GAP * (years.length + 1.2)
  const roll = (x: number, z: number) =>
    (fbm(x * 0.03, z * 0.05) - 0.5) * 4 * smooth(-6, -30, z) +
    smooth(-34, -120, z) * 7 * fbm(x * 0.013, z * 0.02)
  scene.add(
    land(
      roll,
      [from - 60, to + 60, -150, 24.46],
      [190, 140],
      { color: 0xf6c9a6, second: 0xffd12e, detail: 'ground', detailScale: 0.4 },
      (_, z) => 0.05 + smooth(1.7, 2.7, Math.abs(z - 0.6)) * 0.95,
    ),
  )
  const h = (x: number, z: number) =>
    ridged(x * 0.006 + 5, z * 0.006 + 1, 6) * 84 * smooth(-140, -290, z) - 4
  scene.add(
    land(
      h,
      [from - 210, to + 210, -400, -148],
      [230, 90],
      { color: 0xfff4e6, second: 0x8f86e0, detail: 'rock', detailScale: 8 },
      (x, z) => smooth(54, 26, h(x, z)),
    ),
  )

  const flowers: THREE.Matrix4[] = []
  const stems: THREE.Matrix4[] = []
  for (let i = 0; i < 5200; i++) {
    const x = lerp(from - 14, to + 14, rnd())
    const back = rnd() < 0.8
    const z = back ? -2.8 - rnd() ** 1.3 * 22 : 3.6 + rnd() * 2.6
    const y = roll(x, z)
    const s = back ? 0.75 + rnd() * 0.5 : 0.36 + rnd() * 0.2
    stems.push(
      matrix([x, y, z], [0.5 * s, 0.85 * s, 0.5 * s], [0, rnd() * 6, 0]),
    )
    flowers.push(
      matrix([x, y + 0.92 * s, z], 0.13 + rnd() * 0.08, [0.6, rnd() * 6, 0]),
    )
  }
  scene.add(
    inkInstances(
      tuft(9),
      stems,
      { flat: true, fine: true, sway: 0.05 },
      [0x2f9d6b, 0x57b45e, 0x1f8a78],
    ),
  )
  const heads = inkInstances(
    blossom(),
    flowers,
    { flat: true, fine: true, sway: 0.2 },
    [0xffe23d, 0xffc91f, 0xfff07a],
  )
  scene.add(heads)
  const trees = Array.from({ length: 74 }, () => {
    const x = lerp(from - 50, to + 50, rnd())
    const z = -34 - rnd() * 60
    const s = 3.4 + rnd() * 3
    return matrix(
      [x, roll(x, z) - 0.2, z],
      [s * 0.72, s * 1.7, s * 0.72],
      [0, rnd() * 6, 0],
    )
  })
  scene.add(
    inkInstances(
      deodar(3, 7),
      trees,
      { id: 640, detail: 'leaf', detailScale: 0.6 },
      [0x2f9d8a, 0x3f86b0, 0x57b48a],
    ),
  )
  const banks: Bank[] = Array.from({ length: 9 }, (_, i) => ({
    x: from - 60 + i * 27 + rnd() * 10,
    y: 50 + rnd() * 20,
    z: -190,
    size: 13 + rnd() * 8,
    spread: 26 + rnd() * 10,
  }))
  scene.add(clouds(banks, 14, { color: 0xffffff }))

  const slab = new THREE.Shape()
  slab.moveTo(-0.72, 0)
  slab.lineTo(0.72, 0)
  slab.lineTo(0.72, 1.35)
  slab.absarc(0, 1.35, 0.72, 0, Math.PI, false)
  slab.closePath()
  const stone = new THREE.ExtrudeGeometry(slab, {
    depth: 0.42,
    bevelEnabled: true,
    bevelSize: 0.05,
    bevelThickness: 0.05,
    bevelSegments: 2,
    curveSegments: 22,
  })
  const crown = new THREE.Shape()
  crown.moveTo(0.78, 1.32)
  crown.absarc(0, 1.35, 0.79, 0, Math.PI, false)
  crown.lineTo(-0.78, 1.32)
  crown.closePath()
  const cap = new THREE.ExtrudeGeometry(crown, {
    depth: 0.56,
    bevelEnabled: false,
    curveSegments: 22,
  }).translate(0, 0, -0.07)
  const foot = block([2.5, BASE, 1.1], [0, BASE / 2, 0])
  const stones = years.map((year, i) => {
    const group = new THREE.Group()
    group.add(
      inkMesh(stone, { color: 0xfffaf0, id: 900 + i * 20, hatch: 0.6 }),
      inkMesh(cap, { color: 0xffa51f, id: 906 + i * 20, hatch: 0.6 }),
    )
    const plate = inkMesh(new THREE.PlaneGeometry(1.36, 0.68), {
      map: yearTexture(year),
      flat: true,
      id: 900 + i * 20,
    })
    plate.position.set(0, 0.78, 0.486)
    group.add(plate)
    group.position.set(i * STONE_GAP, -0.05, -2.1)
    group.rotation.set(0, 0.1, (i % 2 ? -1 : 1) * 0.035)
    group.scale.setScalar(1.55)
    const base = inkMesh(foot, { color: 0xfff0dc, id: 912 + i * 20 })
    base.position.set(i * STONE_GAP, -0.05, -1.8)
    base.rotation.y = 0.1
    scene.add(group, base)
    return { group, base }
  })
  const runner = new Runner(drawings)
  runner.attach(scene)
  const dog = new Dog(drawings)
  scene.add(dog.mesh)
  const shadow = { center: new THREE.Vector3(), size: 13 }
  const subject = new THREE.Box3()
  let passed = -1

  return {
    scene,
    camera,
    look,
    shadow,
    subject,
    update(m) {
      const x = lerp(
        -STONE_GAP * 0.55,
        STONE_GAP * (years.length - 0.45),
        m.progress,
      )
      const stone = Math.floor(x / STONE_GAP)
      if (stone !== passed) cue('stone', Math.max(stone, passed))
      passed = stone
      runner.place(x, 0, 0.7, 0, m)
      const tall = m.aspect < 1
      const ahead = tall ? 1.5 : 1.9 + Math.sin(m.progress * 19) * 0.7
      dog.place(x + ahead, 0, 1.25, 0, m)
      around(subject, runner.object)
      subject.max.x += ahead
      stones.forEach(({ group, base }) => {
        group.position.y = tall ? BASE - 0.05 : -0.05
        base.visible = tall
      })
      const middle = tall ? linger(x) : x
      camera.fov = tall ? 40 : 30
      camera.position.set(
        middle + 0.6 + m.pointer.x * 0.6,
        (tall ? 2.9 : 2.5) + m.pointer.y * 0.3,
        tall ? 17 : 14,
      )
      const low = m.view && m.view.height <= 500
      camera.lookAt(middle + 0.6, tall ? 2.1 : low ? 0.7 : 1.9, 0)
      shadow.center.set(x, 1, -1)
    },
  }
}

/** Slows the camera at each stone, so a narrow screen shows the year longer. */
function linger(x: number) {
  const stone = Math.round(x / STONE_GAP)
  const off = x / STONE_GAP - stone
  return (stone + off * 0.35 + off ** 3 * 2.6) * STONE_GAP
}
