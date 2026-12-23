import * as THREE from 'three'

type Bone = [
  from: [number, number, number],
  to: [number, number, number],
  r0: number,
  r1: number,
]

const BONES: Bone[] = [
  [[-0.2, 0.115, 0.02], [-0.1, 0.12, -0.15], 0.108, 0.1],
  [[-0.1, 0.12, -0.15], [0.09, 0.135, -0.16], 0.1, 0.118],
  [[0.09, 0.135, -0.16], [0.22, 0.13, -0.03], 0.118, 0.1],
  [[0.22, 0.13, -0.03], [0.2, 0.12, 0.1], 0.085, 0.064],
  [[0.185, 0.115, 0.14], [0.12, 0.1, 0.175], 0.064, 0.056],
  [[0.11, 0.088, 0.18], [-0.05, 0.05, 0.215], 0.04, 0.024],
  [[-0.05, 0.055, 0.215], [-0.062, 0.058, 0.217], 0.02, 0.018],
  [[0.19, 0.165, 0.1], [0.12, 0.178, 0.065], 0.024, 0.014],
  [[0.185, 0.15, 0.2], [0.13, 0.12, 0.245], 0.024, 0.014],
  [[-0.2, 0.1, 0.03], [-0.13, 0.085, 0.08], 0.105, 0.07],
  [[-0.12, 0.035, 0.09], [0.04, 0.025, 0.11], 0.032, 0.022],
  [[0.21, 0.06, 0.05], [0.17, 0.03, 0.26], 0.042, 0.024],
  [[0.17, 0.03, 0.26], [0.04, 0.024, 0.275], 0.024, 0.02],
  [[-0.29, 0.07, 0.02], [-0.27, 0.035, 0.15], 0.032, 0.026],
  [[-0.27, 0.035, 0.15], [-0.14, 0.024, 0.24], 0.026, 0.014],
]
const CELL = 0.0115
const SIZE = [66, 26, 52]
const ORIGIN = [-0.38, -0.02, -0.31]
const BLEND = 0.02

export function dogGeometry() {
  const [nx, ny, nz] = SIZE
  const at = (x: number, y: number, z: number) => x + nx * (y + ny * z)
  const field = new Float32Array(nx * ny * nz)
  for (let z = 0; z < nz; z++)
    for (let y = 0; y < ny; y++)
      for (let x = 0; x < nx; x++)
        field[at(x, y, z)] = distance(
          ORIGIN[0] + x * CELL,
          ORIGIN[1] + y * CELL,
          ORIGIN[2] + z * CELL,
        )

  const positions: number[] = []
  const vertex = new Int32Array(field.length).fill(-1)
  for (let z = 0; z < nz - 1; z++)
    for (let y = 0; y < ny - 1; y++)
      for (let x = 0; x < nx - 1; x++) {
        const point = surfacePoint(
          (dx, dy, dz) => field[at(x + dx, y + dy, z + dz)],
        )
        if (!point) continue
        vertex[at(x, y, z)] = positions.length / 3
        positions.push(
          ORIGIN[0] + (x + point[0]) * CELL,
          ORIGIN[1] + (y + point[1]) * CELL,
          ORIGIN[2] + (z + point[2]) * CELL,
        )
      }

  const step = [1, nx, nx * ny]
  const index: number[] = []
  for (let z = 1; z < nz - 1; z++)
    for (let y = 1; y < ny - 1; y++)
      for (let x = 1; x < nx - 1; x++) {
        const i = at(x, y, z)
        for (let axis = 0; axis < 3; axis++) {
          const inside = field[i] < 0
          if (inside === field[i + step[axis]] < 0) continue
          const u = step[(axis + 1) % 3]
          const v = step[(axis + 2) % 3]
          const [a, b, c, d] = [
            vertex[i],
            vertex[i - u],
            vertex[i - u - v],
            vertex[i - v],
          ]
          if (inside) index.push(a, b, c, a, c, d)
          else index.push(a, c, b, a, d, c)
        }
      }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(positions, 3),
  )
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  return geometry
}

function distance(x: number, y: number, z: number) {
  let sum = 0
  for (const [a, b, r0, r1] of BONES) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]
    const p = [x - a[0], y - a[1], z - a[2]]
    const k = THREE.MathUtils.clamp(
      (p[0] * d[0] + p[1] * d[1] + p[2] * d[2]) /
        (d[0] ** 2 + d[1] ** 2 + d[2] ** 2),
      0,
      1,
    )
    const r = r0 + (r1 - r0) * k
    sum += Math.exp(
      -(Math.hypot(p[0] - d[0] * k, p[1] - d[1] * k, p[2] - d[2] * k) - r) /
        (BLEND * 0.42),
    )
  }
  return -Math.log(sum + 1e-30) * BLEND * 0.42
}

function surfacePoint(sample: (x: number, y: number, z: number) => number) {
  const sum = [0, 0, 0]
  let crossings = 0
  for (let corner = 0; corner < 8; corner++)
    for (let axis = 0; axis < 3; axis++) {
      if (corner & (1 << axis)) continue
      const p = [corner & 1, (corner >> 1) & 1, (corner >> 2) & 1]
      const q = p.map((v, i) => (i === axis ? 1 : v))
      const from = sample(p[0], p[1], p[2])
      const to = sample(q[0], q[1], q[2])
      if (from < 0 === to < 0) continue
      const t = from / (from - to)
      for (let i = 0; i < 3; i++) sum[i] += p[i] + (q[i] - p[i]) * t
      crossings++
    }
  return crossings > 0 ? sum.map((v) => v / crossings) : null
}
