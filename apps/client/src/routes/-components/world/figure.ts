import * as THREE from 'three'
import {
  mergeGeometries,
  mergeVertices,
} from 'three/addons/utils/BufferGeometryUtils.js'

type Ring = [y: number, width: number, depth: number, z: number]

export function buildFigure() {
  const skirt = loft(
    [
      [0, 0.235, 0.2, -0.015],
      [0.03, 0.23, 0.195, -0.012],
      [0.3, 0.185, 0.155, 0],
      [0.6, 0.172, 0.138, 0.005],
      [0.86, 0.172, 0.13, 0],
      [0.98, 0.14, 0.105, 0],
      [1.02, 0.128, 0.095, 0],
    ],
    (a, y) => {
      const loose = Math.max(0, 1 - y / 0.95)
      const pleats =
        Math.abs(Math.sin(a * 6)) * Math.max(0, Math.cos(a)) +
        0.45 * Math.abs(Math.sin(a * 4 + y * 2))
      return pleats * 0.045 * loose + Math.sin(a * 2 + y * 9) * 0.008
    },
  )
  const torso = loft(
    [
      [0.98, 0.134, 0.1, 0],
      [1.08, 0.128, 0.1, 0.005],
      [1.2, 0.15, 0.118, 0.012],
      [1.29, 0.176, 0.105, 0.008],
      [1.34, 0.17, 0.082, 0],
      [1.375, 0.1, 0.062, 0],
      [1.39, 0.052, 0.05, 0.004],
    ],
    (a, y) => Math.max(0, Math.sin(a * 5 + y * 26)) * 0.007,
  )
  const drape = loft(
    [
      [0.42, 0.1, 0.02, -0.17],
      [0.6, 0.105, 0.022, -0.165],
      [0.95, 0.1, 0.026, -0.13],
      [1.2, 0.085, 0.03, -0.115],
      [1.33, 0.07, 0.05, -0.055],
      [1.37, 0.055, 0.05, 0.0],
      [1.375, 0.0, 0.0, 0.0],
    ],
    (a, y) => Math.sin(a * 6 + y * 5) * 0.008,
  ).translate(-0.085, 0, 0)

  const head = new THREE.SphereGeometry(1, 28, 20)
    .scale(0.078, 0.108, 0.092)
    .rotateX(0.32)
    .translate(0, 1.505, 0.028)
  const neck = limb([0, 1.36, 0], [0, 1.44, 0.012], 0.042, 0.038)
  const arms = [-1, 1].flatMap((s) => [
    limb([s * 0.165, 1.3, 0], [s * 0.185, 1.09, 0.06], 0.044, 0.035),
    limb([s * 0.185, 1.09, 0.06], [s * 0.045, 1.1, 0.33], 0.034, 0.022),
    new THREE.SphereGeometry(1, 12, 8)
      .scale(0.034, 0.018, 0.05)
      .translate(s * 0.03, 1.1, 0.355),
  ])
  const hair = new THREE.SphereGeometry(1, 28, 20)
    .scale(0.088, 0.112, 0.092)
    .rotateX(-0.25)
    .translate(0, 1.524, -0.002)
  const bun = new THREE.SphereGeometry(1, 18, 12)
    .scale(0.052, 0.05, 0.045)
    .translate(0, 1.49, -0.098)

  return {
    cloth: join([skirt, torso, drape]),
    skin: join([head, neck, ...arms]),
    hair: join([hair, bun]),
  }
}

function loft(rings: Ring[], fold: (angle: number, y: number) => number) {
  const curve = new THREE.CatmullRomCurve3(
    rings.map(([y, w]) => new THREE.Vector3(w, y, 0)),
  )
  const rows = 48
  const g = new THREE.CylinderGeometry(1, 1, 1, 96, rows, true)
  const pos = g.attributes.position
  const lerp = THREE.MathUtils.lerp
  for (let i = 0; i < pos.count; i++) {
    const p = curve.getPoint(pos.getY(i) + 0.5)
    const k = Math.max(
      1,
      rings.findIndex((r) => p.y <= r[0] + 1e-6),
    )
    const [y0, , d0, z0] = rings[k - 1]
    const [y1, , d1, z1] = rings[k]
    const t = THREE.MathUtils.smoothstep(p.y, y0, y1)
    const a = Math.atan2(pos.getX(i), pos.getZ(i))
    const f = fold(a, p.y)
    pos.setXYZ(
      i,
      Math.sin(a) * (p.x + f),
      p.y,
      Math.cos(a) * (lerp(d0, d1, t) + f) + lerp(z0, z1, t),
    )
  }
  return g
}

function limb(from: number[], to: number[], r0: number, r1: number) {
  const a = new THREE.Vector3(...from)
  const b = new THREE.Vector3(...to)
  const dir = b.clone().sub(a)
  return new THREE.CylinderGeometry(r1, r0, dir.length(), 14, 4)
    .applyQuaternion(
      new THREE.Quaternion().setFromUnitVectors(
        THREE.Object3D.DEFAULT_UP,
        dir.clone().normalize(),
      ),
    )
    .translate(...a.add(b).multiplyScalar(0.5).toArray())
}

function join(parts: THREE.BufferGeometry[]) {
  const merged = mergeGeometries(
    parts.map((p) => {
      p.deleteAttribute('uv')
      p.deleteAttribute('normal')
      const g = mergeVertices(p, 1e-4)
      g.computeVertexNormals()
      return g
    }),
  )
  return merged
}
