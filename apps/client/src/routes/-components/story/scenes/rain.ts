import * as THREE from 'three'

import { cue } from '../../sound/cues'
import { Dog, type Drawings, Runner } from '../figures'
import { around } from '../framing'
import { inkInstances, inkMaterial, inkMesh } from '../ink-material'
import {
  type Bank,
  assemble,
  block,
  boulder,
  clouds,
  gable,
  land,
  matrix,
  tuft,
} from '../kit'
import { fbm, lerp, random, smooth } from '../math'
import type { Look, Shot } from '../types'

const look: Look = {
  sky: [0x16235c, 0x24468a, 0x4d86ad],
  horizon: 0.25,
  sunColor: 0xffffff,
  sun: [0, 0, 0],
  shade: 0x6b6fc0,
  ink: 0x0f0d33,
  fogColor: 0x4a83ab,
  fog: [16, 120, 0.8],
  light: [0.42, 0.66, 0.62],
  rain: 0.6,
}

export function rainShot(drawings: Drawings): Shot {
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(28, 1, 0.3, 500)
  camera.layers.enable(1)
  const rnd = random(4)
  const ground = (x: number, z: number) =>
    (fbm(x * 0.16, z * 0.16) - 0.5) * 1.5 * smooth(2.8, 7, Math.abs(z - 1)) +
    smooth(-9, -44, z) * 8
  scene.add(
    land(
      ground,
      [-50, 50, -60, 16],
      [130, 110],
      {
        color: 0x5b76bf,
        second: 0x2b7f8a,
        detail: 'ground',
        detailScale: 0.35,
      },
      (_, z) => 0.05 + smooth(2.1, 3.3, Math.abs(z - 1)) * 0.95,
    ),
  )
  const puddles = Array.from({ length: 13 }, (_, i) =>
    matrix(
      [-15 + i * 2.6 + rnd(), 0.035, -0.2 + rnd() * 3],
      [0.5 + rnd() * 0.9, 1, 0.2 + rnd() * 0.24],
    ),
  )
  scene.add(
    inkInstances(new THREE.CylinderGeometry(1, 1, 0.02, 26), puddles, {
      color: 0x9fd8ee,
      flat: true,
      id: 140,
    }),
  )

  const shed = assemble([
    { geometry: block([5.2, 2.7, 2.6], [0, 1.35, 0]), color: 0x3f8f9c },
    { geometry: block([5.5, 0.22, 2.9], [0, 0.11, 0.1]), color: 0x7a86cf },
    { geometry: gable(6, 1.25, 3.6, [0, 2.7, 0]), color: 0xb2476b },
    { geometry: block([1.0, 2.0, 0.1], [-1.55, 1.05, 1.32]), color: 0x24306e },
    { geometry: block([0.12, 2.6, 0.12], [-2.6, 1.3, 3.1]), color: 0x6b3b6a },
    { geometry: block([0.12, 2.6, 0.12], [2.6, 1.3, 3.1]), color: 0x6b3b6a },
    {
      geometry: block([5.9, 0.12, 2.3], [0, 2.72, 2.3], [0.2, 0, 0]),
      color: 0xd95f78,
    },
  ])
  const house = inkMesh(shed, { detail: 'wall', detailScale: 0.6 })
  house.position.set(3.4, 0, -4.3)
  scene.add(house)
  const glow = inkMesh(
    assemble([
      {
        geometry: block([1.55, 1.05, 0.06], [0.95, 1.6, 1.33]),
        color: 0xffd94d,
      },
      {
        geometry: block([0.07, 1.05, 0.1], [0.95, 1.6, 1.36]),
        color: 0x24306e,
      },
      {
        geometry: block([1.55, 0.07, 0.1], [0.95, 1.6, 1.36]),
        color: 0x24306e,
      },
    ]),
    { flat: true, fog: 0 },
  )
  glow.position.copy(house.position)
  scene.add(glow)
  const beam = inkMesh(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), {
    color: 0xffe07a,
    flat: true,
    fog: 0,
    id: 190,
  })
  beam.position.set(3.1, 0.05, 0.7)
  beam.scale.set(2.9, 1, 0.95)
  scene.add(beam)

  const wheel = new THREE.TorusGeometry(0.62, 0.06, 8, 30)
  const spokes = [0, 1, 2, 3].map((i) =>
    block([0.05, 1.2, 0.05], [0, 0, 0], [0, 0, (i * Math.PI) / 4]),
  )
  const cart = inkMesh(
    assemble([
      { geometry: block([3, 0.14, 1.35], [0, 1.0, 0]), color: 0xe8a23a },
      { geometry: block([3, 0.3, 0.07], [0, 1.2, 0.66]), color: 0xe8372c },
      {
        geometry: block([1.5, 0.08, 0.08], [2.1, 1.12, 0.5], [0, 0, 0.16]),
        color: 0x8a4a5a,
      },
      ...[0.8, -0.8].flatMap((z) => [
        { geometry: wheel.clone().translate(-0.35, 0.66, z), color: 0x24306e },
        ...spokes.map((s) => ({
          geometry: s.clone().translate(-0.35, 0.66, z),
          color: 0xe8a23a,
        })),
      ]),
    ]),
    { detail: 'none' },
  )
  cart.position.set(2.9, 0, -0.75)
  scene.add(cart)

  const pines: Bank[] = Array.from({ length: 24 }, (_, i) => {
    const x = -42 + i * 3.6
    const z = -15 - rnd() * 20
    return { x, y: ground(x, z) + 1.3, z, size: 5 + rnd() * 3.5, spread: 5 }
  })
  scene.add(clouds(pines, 21, { color: 0x2f7f98, id: 330 }, 16))
  const sky: Bank[] = Array.from({ length: 13 }, (_, i) => ({
    x: -58 + i * 9.6,
    y: 23 + rnd() * 6,
    z: -52,
    size: 13 + rnd() * 5,
    spread: 14,
  }))
  scene.add(clouds(sky, 25, { color: 0x4f6ab8, id: 430, fog: 0.3 }, 18))
  const grass: THREE.Matrix4[] = []
  for (let i = 0; i < 520; i++) {
    const x = -22 + rnd() * 44
    const z = rnd() < 0.55 ? 4 + rnd() * 3.4 : -2.2 - rnd() * 11
    if (Math.abs(x - 3.4) < 3.2 && z < -1 && z > -7) continue
    grass.push(
      matrix([x, ground(x, z), z], 0.22 + rnd() * 0.42, [0, rnd() * 6, 0]),
    )
  }
  scene.add(
    inkInstances(
      tuft(6),
      grass,
      { flat: true, fine: true, sway: 0.1 },
      [0x2b7f8a, 0x379a90, 0x236a86],
    ),
  )
  const stones = Array.from({ length: 16 }, () => {
    const x = -16 + rnd() * 34
    return matrix([x, ground(x, 3.7), 3.7 + rnd()], 0.12 + rnd() * 0.25)
  })
  scene.add(inkInstances(boulder(2), stones, { color: 0x8f98d8, id: 660 }))

  const cowMaterial = inkMaterial({ id: 1400, hatch: 0.5 })
  cowMaterial.defines.HAS_TINT = ''
  const cow = new THREE.Mesh(new THREE.BufferGeometry(), cowMaterial)
  cow.position.set(-5.2, 0.05, -2.1)
  cow.rotation.y = -0.35
  cow.scale.setScalar(1.22)
  scene.add(cow)

  const runner = new Runner(drawings)
  runner.wind.set(-0.8, -0.35, 0.2)
  runner.attach(scene)
  const dog = new Dog(drawings)
  scene.add(dog.mesh)

  const subject = new THREE.Box3()
  const nose = new THREE.Vector3()

  return {
    scene,
    camera,
    look,
    subject,
    shadow: { center: new THREE.Vector3(0, 2, -1), size: 13 },
    update(m) {
      const p = m.progress
      cow.geometry = drawings.get('cow')?.geometry ?? cow.geometry
      const met = p > 0.32 && p < 0.7
      const x =
        p < 0.7
          ? lerp(-6.8, 1.55, smooth(0, 0.3, p))
          : lerp(1.55, 9.5, (p - 0.7) / 0.3)
      runner.pose = met ? 'kneel' : 'auto'
      runner.place(x, 0.03, 0.85, 0, m)
      if (dog.pose === 'curl' && p >= 0.42) cue('whine')
      dog.pose = p < 0.42 ? 'curl' : p < 0.7 ? 'sit' : 'run'
      const d =
        p < 0.42
          ? 3.0
          : p < 0.7
            ? lerp(3.0, 2.75, smooth(0.42, 0.5, p))
            : lerp(2.75, 8.2, (p - 0.7) / 0.3)
      dog.place(d, 0.03, 0.92, p < 0.7 ? Math.PI : 0, m)
      around(subject, runner.object)
        .expandByPoint(nose.copy(dog.mesh.position).setX(d + 0.55))
        .expandByPoint(nose.setX(d - 0.55))
      const tall = m.aspect < 1
      camera.fov = tall ? 42 : 28
      const close = smooth(0.05, 0.42, p) * (1 - smooth(0.68, 0.95, p))
      camera.position.set(
        lerp(-1.5, 1.6, smooth(0, 0.4, p)) + m.pointer.x * 0.4,
        lerp(2.3, 1.7, close) + m.pointer.y * 0.2,
        lerp(17, 11.5, close),
      )
      camera.lookAt(
        lerp(-0.8, 2.0, smooth(0, 0.4, p)),
        lerp(2.5, 1.65, close),
        -1,
      )
    },
  }
}
