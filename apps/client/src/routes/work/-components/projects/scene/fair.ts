import * as THREE from 'three'

import {
  inkInstances,
  inkMesh,
} from '../../../../-components/story/ink-material'
import {
  type Bank,
  assemble,
  block,
  clouds,
  land,
  matrix,
  tuft,
} from '../../../../-components/story/kit'
import {
  fbm,
  lerp,
  random,
  ridged,
  smooth,
} from '../../../../-components/story/math'

const BIG_WHEEL = { x: -10.5, y: 8.6, z: -34, radius: 7.6 }
const CABINS = 12

export function fair() {
  const object = new THREE.Group()
  const rnd = random(17)
  const ground = (x: number, z: number) =>
    (fbm(x * 0.08, z * 0.08) - 0.45) * 3 * smooth(-12, -60, z) - 0.02
  const hills = (x: number, z: number) =>
    ridged(x * 0.013 + 7, z * 0.013 + 4, 5) * 46 * smooth(-80, -190, z) - 5
  object.add(
    land(
      ground,
      [-70, 70, -100, 14],
      [140, 100],
      {
        color: 0xf6a58c,
        second: 0xe88a7c,
        detail: 'ground',
        detailScale: 1.1,
      },
      (x, z) => 0.2 + smooth(-7, -30, z) * 0.35 + fbm(x * 0.3, z * 0.5) * 0.2,
    ),
    land(hills, [-220, 220, -280, -80], [170, 70], {
      color: 0xb59be6,
      detail: 'rock',
      detailScale: 7,
    }),
    ...tents(rnd),
    ...bunting(),
  )
  const grass = Array.from({ length: 150 }, () => {
    const x = lerp(-13, 15, rnd())
    const z = rnd() < 0.4 ? 3.4 + rnd() * 1.6 : -4 - rnd() * 14
    return matrix([x, ground(x, z), z], 0.2 + rnd() * 0.34, [0, rnd() * 6, 0])
  })
  object.add(
    inkInstances(
      tuft(5),
      grass,
      { flat: true, fine: true, sway: 0.08 },
      [0x5a9a5f, 0x3f7f73],
    ),
  )
  const banks: Bank[] = Array.from({ length: 7 }, (_, i) => ({
    x: -86 + i * 29 + rnd() * 9,
    y: 38 + rnd() * 18,
    z: -160,
    size: 9 + rnd() * 6,
    spread: 20 + rnd() * 9,
  }))
  const sky = clouds(banks, 12, { color: 0xfff3d6 })
  const wheel = bigWheel()
  object.add(sky, ...wheel.parts)
  return {
    object,
    update(time: number) {
      wheel.turn(Math.floor(time * 12) / 12)
      sky.position.x = Math.sin(time * 0.05) * 5
    },
  }
}

function tents(rnd: () => number) {
  const colors = [0xf0628a, 0x17898a, 0xff8a3c, 0x6b57c4]
  const places = [
    [8.6, -9, 2.5],
    [13.2, -13, 3.2],
    [6.4, -17, 2.8],
    [-6.8, -11, 2.4],
    [-12, -15, 3.1],
    [-17, -20, 3.4],
    [18.5, -19, 3.6],
    [1, -22, 3],
    [11.5, -25, 3.4],
  ]
  return places.map(([x, z, size], i) => {
    const color = colors[i % colors.length]
    const stripes = Array.from({ length: 12 }, (_, k) => {
      const from = (k / 12) * Math.PI * 2
      const roof = new THREE.ConeGeometry(
        size,
        size * 0.9,
        3,
        1,
        true,
        from,
        Math.PI / 6,
      )
      const side = new THREE.CylinderGeometry(
        size * 0.86,
        size * 0.92,
        size * 0.8,
        3,
        1,
        true,
        from,
        Math.PI / 6,
      )
      const shade = k % 2 ? 0xfff3d6 : color
      return [
        { geometry: roof.translate(0, size * 1.25, 0), color: shade },
        { geometry: side.translate(0, size * 0.4, 0), color: shade },
      ]
    }).flat()
    const flag = {
      geometry: block([0.5, 0.26, 0.03], [0.28, size * 1.98, 0]),
      color: colors[(i + 2) % 4],
    }
    const pole = {
      geometry: block([0.05, 0.6, 0.05], [0, size * 1.86, 0]),
      color: 0x4a2a6b,
    }
    const tent = inkMesh(assemble([...stripes, flag, pole]), {
      id: 800 + i * 60,
      side: THREE.DoubleSide,
      hatch: 0.4,
    })
    tent.position.set(x, 0, z)
    tent.rotation.y = rnd() * 2
    return tent
  })
}

function bunting() {
  const colors = [0xf0628a, 0x17898a, 0xfff3d6, 0x6b57c4, 0xff8a3c]
  const from = new THREE.Vector3()
  const lines = [
    [
      [1.5, 5.75, -0.4],
      [9.5, 6.9, -5],
    ],
    [
      [-1.5, 5.75, -0.4],
      [-9.5, 7.1, -5],
    ],
  ]
  return lines.map(([a, b], n) => {
    const point = (t: number) =>
      from
        .set(...(a as [number, number, number]))
        .lerp(new THREE.Vector3(...(b as [number, number, number])), t)
        .setY(lerp(a[1], b[1], t) - Math.sin(t * Math.PI) * 0.9)
        .clone()
    const rope = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([0, 0.25, 0.5, 0.75, 1].map(point)),
      30,
      0.018,
      5,
    )
    const flags = Array.from({ length: 15 }, (_, i) => {
      const at = point((i + 0.6) / 15.4)
      const flag = new THREE.BufferGeometry()
      flag.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(
          [-0.17, 0, 0, 0, -0.42, 0, 0.17, 0, 0],
          3,
        ),
      )
      flag.setAttribute(
        'normal',
        new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3),
      )
      flag.setIndex([0, 1, 2])
      return {
        geometry: flag.translate(at.x, at.y, at.z),
        color: colors[(i + n) % colors.length],
      }
    })
    return inkMesh(assemble([{ geometry: rope, color: 0x4a2a6b }, ...flags]), {
      id: 1350 + n * 40,
      side: THREE.DoubleSide,
      flat: true,
    })
  })
}

function bigWheel() {
  const { x, y, z, radius } = BIG_WHEEL
  const rim = (r: number) => ({
    geometry: new THREE.TorusGeometry(r, 0.13, 6, 60),
    color: 0x6b57c4,
  })
  const spokes = Array.from({ length: CABINS / 2 }, (_, i) => ({
    geometry: block(
      [0.13, radius * 2, 0.13],
      [0, 0, 0],
      [0, 0, (i * Math.PI * 2) / CABINS],
    ),
    color: 0x6b57c4,
  }))
  const frame = inkMesh(
    assemble([rim(radius), rim(radius * 0.72), ...spokes]),
    {
      id: 1440,
      flat: true,
      whole: true,
    },
  )
  frame.position.set(x, y, z)
  const legs = inkMesh(
    assemble(
      [-1, 1].map((side) => ({
        geometry: block(
          [0.34, y + 1, 0.3],
          [side * 2.1, -y / 2, 0.5],
          [0, 0, side * 0.46],
        ),
        color: 0x4a2a6b,
      })),
    ),
    { id: 1480 },
  )
  legs.position.set(x, y, z)
  const cabin = new THREE.SphereGeometry(0.82, 12, 8, 0, Math.PI * 2, 0.9)
  const cabins = inkInstances(
    cabin,
    Array.from({ length: CABINS }, () => matrix([0, 0, 0])),
    { id: 1500, side: THREE.DoubleSide },
    [0xf0628a, 0xfff3d6, 0xff8a3c, 0x17898a],
  )
  return {
    parts: [frame, legs, cabins],
    turn(time: number) {
      const angle = time * 0.09
      frame.rotation.z = angle
      for (let i = 0; i < CABINS; i++) {
        const a = angle + (i / CABINS) * Math.PI * 2
        cabins.setMatrixAt(
          i,
          matrix([
            x + Math.cos(a) * radius,
            y + Math.sin(a) * radius - 0.5,
            z + 0.4,
          ]),
        )
      }
      cabins.instanceMatrix.needsUpdate = true
    },
  }
}
