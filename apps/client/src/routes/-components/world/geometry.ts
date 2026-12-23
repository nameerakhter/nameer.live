import * as THREE from 'three'

import { crowdPlaces, personGeometry } from './crowd'
import { dogGeometry } from './dog'
import { buildFigure } from './figure'
import {
  ARCADE,
  ARCADE_H,
  ARCH_W,
  buildBoxes,
  DOG,
  FIGURE,
  Kind,
  type Lamp,
  random,
  TOP,
} from './layout'

type Placement = { matrix: THREE.Matrix4; kind: Kind }

export function buildStone(material: THREE.Material, lamps: Lamp[]) {
  const boxes = instanced(
    new THREE.BoxGeometry(1, 1, 1),
    material,
    buildBoxes().map((b) => ({
      kind: b.kind,
      matrix: new THREE.Matrix4().compose(
        new THREE.Vector3(b.x, b.y, b.z),
        new THREE.Quaternion().setFromAxisAngle(
          THREE.Object3D.DEFAULT_UP,
          b.turn,
        ),
        new THREE.Vector3(b.sx, b.sy, b.sz),
      ),
    })),
  )
  const arcade = buildArcade(material)
  const bowls = instanced(
    bowlGeometry(),
    material,
    lamps.map((l) => ({
      kind: Kind.Clay,
      matrix: new THREE.Matrix4().makeTranslation(l.x, l.y, l.z),
    })),
  )
  const parts = buildFigure()
  const matrix = new THREE.Matrix4().makeTranslation(...FIGURE)
  const figure = [
    instanced(parts.cloth, material, [{ kind: Kind.Cloth, matrix }]),
    instanced(parts.skin, material, [{ kind: Kind.Skin, matrix }]),
    instanced(parts.hair, material, [{ kind: Kind.Hair, matrix }]),
  ]
  const dog = instanced(dogGeometry(), material, [
    {
      kind: Kind.Fur,
      matrix: new THREE.Matrix4()
        .makeRotationY(-1.05)
        .setPosition(DOG[0] + 0.03, DOG[1], DOG[2] - 0.1),
    },
  ])
  const crowd = instanced(
    personGeometry(),
    material,
    crowdPlaces().map((matrix) => ({ kind: Kind.Crowd, matrix })),
  )
  return { boxes, arcade, bowls, figure, dog, crowd }
}

function instanced(
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  items: Placement[],
) {
  const rnd = random(items.length)
  const mesh = new THREE.InstancedMesh(geometry, material, items.length)
  items.forEach((item, i) => mesh.setMatrixAt(i, item.matrix))
  geometry.setAttribute(
    'aKind',
    new THREE.InstancedBufferAttribute(
      Float32Array.from(items, (i) => i.kind),
      1,
    ),
  )
  geometry.setAttribute(
    'aSeed',
    new THREE.InstancedBufferAttribute(
      Float32Array.from(items, () => rnd()),
      1,
    ),
  )
  mesh.frustumCulled = false
  return mesh
}

function buildArcade(material: THREE.Material) {
  const count = Math.ceil((ARCADE * 2) / ARCH_W)
  const pitch = (ARCADE * 2) / count
  const ring = (
    each: number,
    d: number,
    y: number,
    kind: Kind,
    offset = 0.5,
  ) => {
    const items: Placement[] = []
    const n = Math.round((ARCADE * 2) / each)
    for (let side = 0; side < 4; side++)
      for (let i = 0; i < n; i++) {
        const u = -ARCADE + (i + offset) * ((ARCADE * 2) / n)
        items.push({
          kind,
          matrix: new THREE.Matrix4()
            .makeRotationY((side * Math.PI) / 2)
            .multiply(new THREE.Matrix4().makeTranslation(u, y, -d)),
        })
      }
    return items
  }
  const long = ARCADE * 2 + 0.6
  const slab = (w: number, h: number, depth: number) =>
    new THREE.BoxGeometry(w, h, depth)
  return [
    instanced(
      archGeometry(pitch),
      material,
      ring(pitch, ARCADE + 0.45, TOP, Kind.Trim),
    ),
    instanced(
      columnGeometry(),
      material,
      ring(pitch, ARCADE - 0.02, TOP, Kind.Trim, 0),
    ),
    instanced(
      chhajjaGeometry(pitch),
      material,
      ring(pitch, ARCADE, TOP + 3.72, Kind.Mortar),
    ),
    instanced(
      merlonGeometry(),
      material,
      ring(0.62, ARCADE + 0.3, TOP + ARCADE_H + 0.55, Kind.Trim),
    ),
    instanced(
      slab(long, 0.9, 0.5),
      material,
      ring(ARCADE * 2, ARCADE + 0.3, TOP + ARCADE_H + 0.1, Kind.Trim),
    ),
    instanced(
      slab(long + 7, 0.3, 3.6),
      material,
      ring(ARCADE * 2, ARCADE + 1.9, TOP + 4, Kind.Trim),
    ),
    instanced(
      slab(long + 7, 5, 0.4),
      material,
      ring(ARCADE * 2, ARCADE + 3.4, TOP + 2.4, Kind.Trim),
    ),
  ]
}

function archGeometry(width: number) {
  const h = 4.1
  const shape = new THREE.Shape()
  shape.moveTo(-width / 2, 0)
  shape
    .lineTo(-width / 2, h)
    .lineTo(width / 2, h)
    .lineTo(width / 2, 0)
    .lineTo(0.92, 0)
    .lineTo(0.92, 2.1)
  const lobes = 9
  const at = (t: number) => {
    const a = Math.PI * t
    return [
      Math.cos(a) * 0.92,
      2.1 + Math.sin(a) * 1.02 + Math.pow(Math.sin(a), 6) * 0.14,
    ]
  }
  for (let i = 0; i < lobes; i++) {
    const [x1, y1] = at((i + 1) / lobes)
    const [cx, cy] = at((i + 0.5) / lobes)
    const out = 0.17
    shape.quadraticCurveTo(cx * (1 + out), 2.1 + (cy - 2.1) * (1 + out), x1, y1)
  }
  shape.lineTo(-0.92, 0).lineTo(-width / 2, 0)
  return new THREE.ExtrudeGeometry(shape, {
    depth: 0.45,
    bevelEnabled: false,
    curveSegments: 5,
  })
}

function columnGeometry() {
  const p = [
    [0.2, 0],
    [0.2, 0.22],
    [0.15, 0.28],
    [0.17, 0.36],
    [0.115, 0.44],
    [0.13, 1.1],
    [0.105, 1.75],
    [0.15, 1.82],
    [0.12, 1.9],
    [0.21, 2.06],
    [0.21, 2.16],
    [0, 2.16],
  ]
  return new THREE.LatheGeometry(
    p.map(([x, y]) => new THREE.Vector2(x, y)),
    10,
  )
}

function chhajjaGeometry(width: number) {
  const s = new THREE.Shape()
  s.moveTo(-0.1, 0.12)
    .lineTo(0.95, -0.24)
    .lineTo(0.95, -0.31)
    .lineTo(-0.1, -0.02)
  const g = new THREE.ExtrudeGeometry(s, { depth: width, bevelEnabled: false })
  return g.rotateY(-Math.PI / 2).translate(width / 2, 0, 0)
}

function merlonGeometry() {
  const s = new THREE.Shape()
  s.moveTo(-0.24, 0)
    .lineTo(-0.24, 0.32)
    .quadraticCurveTo(-0.24, 0.5, 0, 0.66)
    .quadraticCurveTo(0.24, 0.5, 0.24, 0.32)
    .lineTo(0.24, 0)
  return new THREE.ExtrudeGeometry(s, {
    depth: 0.2,
    bevelEnabled: false,
    curveSegments: 4,
  }).translate(0, 0, -0.1)
}

function bowlGeometry() {
  const p = [
    [0.028, 0.004],
    [0.066, 0.04],
    [0.06, 0.045],
    [0.0, 0.026],
  ]
  return new THREE.LatheGeometry(
    p.map(([x, y]) => new THREE.Vector2(x, y)),
    6,
  )
}
