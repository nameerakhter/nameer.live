import * as THREE from 'three'

import { type Drawings, Runner } from '../figures'
import { inkInstances } from '../ink-material'
import {
  type Bank,
  blossom,
  boulder,
  clouds,
  deodar,
  land,
  matrix,
  tuft,
} from '../kit'
import { lettering } from '../lettering'
import { clamp, fbm, lerp, random, ridged, smooth } from '../math'
import type { Look, Shot } from '../types'

const look: Look = {
  sky: [0xf0584a, 0xff9d5c, 0xffe9a3],
  horizon: 0.3,
  sunColor: 0xfffbe0,
  sun: [0.2, 0.62, 0],
  shade: 0x8f7fd6,
  ink: 0x231545,
  fogColor: 0xffd3a6,
  fog: [90, 900, 0.62],
  light: [-0.78, 0.5, 0.36],
}

const crestZ = (x: number) =>
  Math.sin(x * 0.11) * 2.2 + Math.sin(x * 0.043 + 1) * 3
const crestY = (x: number) =>
  0.1 * x +
  Math.sin(x * 0.19) * 0.7 +
  1.6 * smooth(2, 10, x) -
  11 * smooth(12.4, 17, x)

function ridge(x: number, z: number) {
  const d = z - crestZ(x)
  const flat = Math.max(0, Math.abs(d) - 0.8)
  const side = flat * (d > 0 ? 0.62 : 1.6) + flat * flat * 0.045
  const rock =
    (fbm(x * 0.32, z * 0.32) - 0.5) * 2.6 * clamp(flat * 0.6) +
    (ridged(x * 0.09, z * 0.09 + 4) - 0.45) * 5 * clamp(flat * 0.2)
  return crestY(x) - side + rock
}

/** Space in pixels under the header, and under the feet of the runner. */
const NAME_GAP = 14
const FEET_GAP = 20

/** From the camera to the highest peak. */
const SUMMIT_AWAY = 610

type Peak = {
  cx: number
  cz: number
  h: number
  r: number
  seed: number
  second: number
}

const PEAKS: readonly Peak[] = [
  { cx: 10, cz: -600, h: 262, r: 205, seed: 21.4, second: 0x3b62b8 },
  { cx: -250, cz: -640, h: 172, r: 270, seed: 5.7, second: 0x5277c6 },
  { cx: 300, cz: -640, h: 178, r: 270, seed: 14.2, second: 0x5277c6 },
  { cx: -90, cz: -900, h: 190, r: 300, seed: 9.1, second: 0x8a94d6 },
  { cx: 170, cz: -920, h: 196, r: 300, seed: 31.1, second: 0x8a94d6 },
]

const peakHeight = (p: Peak) => (x: number, z: number) => {
  const d = Math.hypot((x - p.cx) / p.r, (z - p.cz) / p.r)
  const f = 2.4 / p.r
  const wx = x + (fbm(x * f * 0.8, z * f * 0.8 + 5) - 0.5) * p.r * 0.35
  const n = ridged(wx * f + p.seed, z * f + p.seed, 6)
  return (
    p.h *
      (Math.max(0, 1 - d) ** 1.9 * 0.98 +
        (n - 0.5) * 0.66 * smooth(1.1, 0.25, d) * smooth(-0.08, 0.3, d)) -
    70 * smooth(0.75, 1.1, d)
  )
}

export function coverShot(drawings: Drawings): Shot {
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(34, 1, 0.3, 4000)
  camera.layers.enable(1)
  scene.add(
    land(
      ridge,
      [-46, 30, -26, 26],
      [300, 200],
      {
        color: 0xffcf4a,
        second: 0x178a78,
        detail: 'ground',
        detailScale: 0.35,
        hatch: 0.8,
      },
      (x, z) => 0.1 + smooth(0.55, 1.5, Math.abs(z - crestZ(x))) * 0.9,
    ),
  )
  const mountains = new THREE.Group()
  scene.add(mountains)
  for (const p of PEAKS) {
    const height = peakHeight(p)
    mountains.add(
      land(
        height,
        [p.cx - p.r, p.cx + p.r, p.cz - p.r, p.cz + p.r],
        [170, 170],
        {
          color: 0xfff4e2,
          second: p.second,
          detail: 'rock',
          detailScale: 15,
          hatch: 0.7,
        },
        (x, z) => smooth(p.h * 0.5, p.h * 0.14, height(x, z)),
      ),
    )
  }
  const summit = new THREE.Box3().setFromObject(mountains.children[0]).max.y

  const rnd = random(5)
  const sea: Bank[] = []
  for (let i = 0; i < 90; i++) {
    const z = -60 - i * 6 - rnd() * 16
    sea.push({
      x: (rnd() - 0.5) * (130 - z * 1.35),
      y: -31 + z * 0.02 - rnd() * 6,
      z,
      size: 13 - z * 0.034 + rnd() * 8,
      spread: 22 - z * 0.075,
    })
  }
  const cloudSea = clouds(sea, 11, { color: 0xfff1e0 })
  scene.add(cloudSea)
  const veil = clouds(
    [
      { x: -118, y: 62, z: -420, size: 26, spread: 78 },
      { x: 196, y: 74, z: -430, size: 24, spread: 62 },
    ],
    29,
    { color: 0xffffff, id: 50 },
    34,
  )
  scene.add(veil)

  const trees: THREE.Matrix4[] = []
  for (let i = 0; i < 1600 && trees.length < 260; i++) {
    const x = -40 + rnd() * 50
    const front = rnd() < 0.6
    const d = front ? 5 + rnd() * 14 : 2.6 + rnd() * 9
    const z = crestZ(x) + (front ? d : -d)
    if (x > -16 && front) continue
    if (x > -4 || fbm(x * 0.13, z * 0.13 + 7) < 0.42) continue
    const s = 1.7 + rnd() * 1.9
    trees.push(
      matrix(
        [x, ridge(x, z) - 0.25, z],
        [s, s * (1.2 + rnd() * 0.5), s],
        [0, rnd() * 6, (rnd() - 0.5) * 0.08],
      ),
    )
  }
  scene.add(
    inkInstances(
      deodar(2),
      trees,
      { hatch: 0.6, detail: 'leaf', detailScale: 0.5, sway: 0.012, id: 700 },
      [0x0f6e6e, 0x178a78, 0x135a72, 0x2a9d74],
    ),
  )
  const flowers: THREE.Matrix4[] = []
  const stones: THREE.Matrix4[] = []
  const tufts: THREE.Matrix4[] = []
  for (let i = 0; i < 1500; i++) {
    const x = -20 + rnd() * 34
    const d = 1.3 + rnd() ** 1.5 * 8
    const z = crestZ(x) + d
    if (i % 14 === 0) {
      const s = 0.08 + rnd() * 0.22
      stones.push(
        matrix([x, ridge(x, z), z], [s * 1.4, s, s], [rnd(), rnd() * 6, rnd()]),
      )
    } else if (fbm(x * 0.4, z * 0.4) > 0.47)
      flowers.push(
        matrix([x, ridge(x, z) + 0.07, z], 0.05 + rnd() * 0.04, [
          (rnd() - 0.2) * 0.9,
          rnd() * 6,
          0,
        ]),
      )
    else
      tufts.push(
        matrix([x, ridge(x, z) - 0.02, z], 0.12 + rnd() * 0.16, [
          0,
          rnd() * 6,
          0,
        ]),
      )
  }
  scene.add(
    inkInstances(
      blossom(),
      flowers,
      { hatch: 0, fine: true },
      [0xff4f6d, 0xffffff, 0xff8fb0, 0xffcf4a],
    ),
  )
  scene.add(inkInstances(boulder(3), stones, { color: 0xd9c7e8, id: 900 }))

  scene.add(
    inkInstances(
      tuft(4),
      tufts,
      { flat: true, fine: true, sway: 0.03 },
      [0x0f6e6e, 0x35b083, 0x5cc48a],
    ),
  )

  const titles = {
    wide: lettering(['Nameer  Akhter'], '#fff3d6', '#8c1d3f'),
    tall: lettering(['Nameer', 'Akhter'], '#fff3d6', '#8c1d3f'),
  }
  scene.add(titles.wide, titles.tall)
  const runner = new Runner(drawings)
  runner.attach(scene)
  const focus = new THREE.Vector3()
  const shadow = { center: new THREE.Vector3(), size: 22 }

  return {
    scene,
    camera,
    look,
    shadow,
    update(m) {
      const p = m.progress
      const x = lerp(9.4, -14, smooth(0.08, 1, p))
      const z = crestZ(x)
      const y = ridge(x, z)
      const tall = m.aspect < 1
      runner.place(x, y - 0.02, z, 0, m)
      camera.fov = tall ? 48 : 34
      camera.position.set(
        x - (tall ? 1.2 : lerp(4.7, 1.6, p)) + m.pointer.x * 0.5,
        y + lerp(1.0, 2.2, p) + m.pointer.y * 0.25,
        z + lerp(13, 10.5, p),
      )
      const slope = Math.tan((camera.fov * Math.PI) / 360)
      const height = m.view?.height ?? 1
      const free = m.view?.free ?? { top: 0, bottom: height }
      focus.set(x - (tall ? 1.2 : lerp(4.7, 2.6, p)), y + 2.75, z)
      if (tall) {
        const feet = Math.min(free.bottom - FEET_GAP, height * 0.77)
        const down = Math.atan2(camera.position.y - y, camera.position.z - z)
        const tilt = down - Math.atan(((feet / height) * 2 - 1) * slope)
        const reach = camera.position.z - z
        focus.y = camera.position.y - Math.tan(tilt) * reach
      }
      camera.lookAt(focus)
      const far = 820
      const share = tall ? 0.92 : 0.9
      const title = tall ? titles.tall : titles.wide
      titles.wide.visible = !tall
      titles.tall.visible = tall
      title.scale.setScalar(2 * slope * far * m.aspect * share)
      const across = height * m.aspect * share
      const below = free.top + NAME_GAP
      const upright =
        (1 - ((below + across * 0.217) / height) * 2) * slope * far
      const short = (1 - ((below + across * 0.05) / height) * 2) * slope * far
      const low = !tall && height <= 500
      const up = tall ? upright : low ? short : 0.69 * slope * far + p * 24
      title.position
        .set(0, up, -far)
        .applyQuaternion(camera.quaternion)
        .add(camera.position)
      title.quaternion.copy(camera.quaternion)
      const nameEnds = below + across * (tall ? 0.42 : 0.09)
      const rise =
        Math.atan((1 - (nameEnds / height) * 2) * slope) + camera.rotation.x
      const top = camera.position.y + Math.tan(rise) * SUMMIT_AWAY
      const squash = tall || low ? clamp(top / summit, 0.35, 1) : 1
      mountains.scale.y = squash
      veil.position.y = (squash - 1) * 62
      shadow.center.set(x - 4, y, z)
      veil.position.x = Math.sin(m.time * 0.05) * 14
      cloudSea.position.y = Math.sin(m.time * 0.2) * 1.4
    },
  }
}
