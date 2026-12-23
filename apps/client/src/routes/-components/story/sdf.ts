import { type Vec, clamp } from './math'

export type Field = (x: number, y: number, z: number) => number
export type Part = {
  field: Field
  min: Vec
  max: Vec
  cell: number
  color: number
  id: number
}
export type MeshData = {
  position: Float32Array
  normal: Int8Array
  color: Uint8Array
  part: Float32Array
  index: Uint32Array
}

export const ball =
  (c: Vec, r: number): Field =>
  (x, y, z) =>
    Math.hypot(x - c[0], y - c[1], z - c[2]) - r

export const egg = (c: Vec, r: Vec, tilt = 0): Field => {
  const cs = Math.cos(tilt)
  const sn = Math.sin(tilt)
  const m = Math.min(r[0], r[1], r[2])
  return (x, y, z) => {
    const px = x - c[0]
    const py = y - c[1]
    const dx = (px * cs + py * sn) / r[0]
    const dy = (py * cs - px * sn) / r[1]
    const dz = (z - c[2]) / r[2]
    const k0 = Math.hypot(dx, dy, dz)
    const k1 = Math.hypot(dx / r[0], dy / r[1], dz / r[2])
    return k1 < 1e-6 ? -m : (k0 * (k0 - 1)) / k1
  }
}

export const cone = (a: Vec, b: Vec, ra: number, rb: number): Field => {
  const bx = b[0] - a[0]
  const by = b[1] - a[1]
  const bz = b[2] - a[2]
  const l = bx * bx + by * by + bz * bz || 1e-6
  return (x, y, z) => {
    const px = x - a[0]
    const py = y - a[1]
    const pz = z - a[2]
    const h = clamp((px * bx + py * by + pz * bz) / l)
    return (
      Math.hypot(px - bx * h, py - by * h, pz - bz * h) - (ra + (rb - ra) * h)
    )
  }
}

export const box = (c: Vec, half: Vec, round: number, tilt = 0): Field => {
  const cs = Math.cos(tilt)
  const sn = Math.sin(tilt)
  return (x, y, z) => {
    const px = x - c[0]
    const py = y - c[1]
    const qx = Math.abs(px * cs + py * sn) - half[0] + round
    const qy = Math.abs(py * cs - px * sn) - half[1] + round
    const qz = Math.abs(z - c[2]) - half[2] + round
    return (
      Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) +
      Math.min(Math.max(qx, qy, qz), 0) -
      round
    )
  }
}

export const ring = (c: Vec, axis: Vec, radius: number, r: number): Field => {
  const l = Math.hypot(...axis)
  const [ax, ay, az] = [axis[0] / l, axis[1] / l, axis[2] / l]
  return (x, y, z) => {
    const px = x - c[0]
    const py = y - c[1]
    const pz = z - c[2]
    const h = px * ax + py * ay + pz * az
    return (
      Math.hypot(
        Math.hypot(px - ax * h, py - ay * h, pz - az * h) - radius,
        h,
      ) - r
    )
  }
}

export const blend =
  (k: number, ...fields: Field[]): Field =>
  (x, y, z) => {
    let d = fields[0](x, y, z)
    for (let i = 1; i < fields.length; i++) {
      const e = fields[i](x, y, z)
      const h = Math.max(k - Math.abs(d - e), 0) / k
      d = Math.min(d, e) - h * h * k * 0.25
    }
    return d
  }

const CORNERS = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [
  i & 1,
  (i >> 1) & 1,
  i >> 2,
])
const EDGES: number[][] = []
for (let i = 0; i < 8; i++)
  for (let b = 0; b < 3; b++) if (!(i & (1 << b))) EDGES.push([i, i | (1 << b)])

export function meshParts(parts: readonly Part[]): MeshData {
  const position: number[] = []
  const normal: number[] = []
  const color: number[] = []
  const ids: number[] = []
  const index: number[] = []
  for (const part of parts) netPart(part, position, normal, color, ids, index)
  return {
    position: new Float32Array(position),
    normal: Int8Array.from(normal, (v) => Math.round(v * 127)),
    color: Uint8Array.from(color, (v) => Math.round(v * 255)),
    part: new Float32Array(ids),
    index: new Uint32Array(index),
  }
}

function netPart(
  part: Part,
  position: number[],
  normal: number[],
  color: number[],
  ids: number[],
  index: number[],
) {
  const { field, min, max, cell } = part
  const nx = Math.ceil((max[0] - min[0]) / cell) + 1
  const ny = Math.ceil((max[1] - min[1]) / cell) + 1
  const nz = Math.ceil((max[2] - min[2]) / cell) + 1
  const grid = new Float32Array(nx * ny * nz).fill(1)
  const at = (i: number, j: number, k: number) => i + nx * (j + ny * k)
  const B = 5
  const reach = B * cell * 0.9 * 1.8
  for (let k = 0; k < nz; k += B)
    for (let j = 0; j < ny; j += B)
      for (let i = 0; i < nx; i += B) {
        const h = B / 2
        const c = field(
          min[0] + (i + h) * cell,
          min[1] + (j + h) * cell,
          min[2] + (k + h) * cell,
        )
        const skip = Math.abs(c) > reach
        for (let kk = k; kk < Math.min(k + B, nz); kk++)
          for (let jj = j; jj < Math.min(j + B, ny); jj++)
            for (let ii = i; ii < Math.min(i + B, nx); ii++)
              grid[at(ii, jj, kk)] = skip
                ? c
                : field(
                    min[0] + ii * cell,
                    min[1] + jj * cell,
                    min[2] + kk * cell,
                  )
      }
  const cells = new Int32Array(nx * ny * nz).fill(-1)
  const r = ((part.color >> 16) & 255) / 255
  const g = ((part.color >> 8) & 255) / 255
  const b = (part.color & 255) / 255
  for (let k = 0; k < nz - 1; k++)
    for (let j = 0; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        let mask = 0
        for (let c = 0; c < 8; c++) {
          const o = CORNERS[c]
          if (grid[at(i + o[0], j + o[1], k + o[2])] < 0) mask |= 1 << c
        }
        if (mask === 0 || mask === 255) continue
        let sx = 0
        let sy = 0
        let sz = 0
        let n = 0
        for (const [p, q] of EDGES) {
          if (((mask >> p) & 1) === ((mask >> q) & 1)) continue
          const a = CORNERS[p]
          const e = CORNERS[q]
          const va = grid[at(i + a[0], j + a[1], k + a[2])]
          const ve = grid[at(i + e[0], j + e[1], k + e[2])]
          const t = va / (va - ve)
          sx += a[0] + (e[0] - a[0]) * t
          sy += a[1] + (e[1] - a[1]) * t
          sz += a[2] + (e[2] - a[2]) * t
          n++
        }
        let x = min[0] + (i + sx / n) * cell
        let y = min[1] + (j + sy / n) * cell
        let z = min[2] + (k + sz / n) * cell
        const e = cell * 0.35
        let gx = 0
        let gy = 1
        let gz = 0
        for (let pass = 0; pass < 2; pass++) {
          gx = field(x + e, y, z) - field(x - e, y, z)
          gy = field(x, y + e, z) - field(x, y - e, z)
          gz = field(x, y, z + e) - field(x, y, z - e)
          const l = Math.hypot(gx, gy, gz) || 1
          gx /= l
          gy /= l
          gz /= l
          if (pass) break
          const d = clamp(field(x, y, z), -cell * 0.5, cell * 0.5)
          x -= gx * d
          y -= gy * d
          z -= gz * d
        }
        cells[at(i, j, k)] = position.length / 3
        position.push(x, y, z)
        normal.push(gx, gy, gz)
        color.push(r, g, b)
        ids.push(part.id)
      }
  const quad = (a: number, b2: number, c: number, d: number, flip: boolean) => {
    if (a < 0 || b2 < 0 || c < 0 || d < 0) return
    if (flip) index.push(a, c, b2, a, d, c)
    else index.push(a, b2, c, a, c, d)
  }
  for (let k = 1; k < nz - 1; k++)
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        const s = grid[at(i, j, k)] < 0
        if (s !== grid[at(i + 1, j, k)] < 0)
          quad(
            cells[at(i, j - 1, k - 1)],
            cells[at(i, j, k - 1)],
            cells[at(i, j, k)],
            cells[at(i, j - 1, k)],
            !s,
          )
        if (s !== grid[at(i, j + 1, k)] < 0)
          quad(
            cells[at(i - 1, j, k - 1)],
            cells[at(i - 1, j, k)],
            cells[at(i, j, k)],
            cells[at(i, j, k - 1)],
            !s,
          )
        if (s !== grid[at(i, j, k + 1)] < 0)
          quad(
            cells[at(i - 1, j - 1, k)],
            cells[at(i, j - 1, k)],
            cells[at(i, j, k)],
            cells[at(i - 1, j, k)],
            !s,
          )
      }
}
