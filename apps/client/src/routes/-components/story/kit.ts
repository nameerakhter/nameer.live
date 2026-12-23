import * as THREE from 'three'

import { type Surface, inkInstances, inkMesh } from './ink-material'
import { noise, random } from './math'

export type Height = (x: number, z: number) => number

export function land(
  height: Height,
  area: readonly [number, number, number, number],
  grid: readonly [number, number],
  surface: Surface,
  mask?: Height,
) {
  const [x0, x1, z0, z1] = area
  const [nx, nz] = grid
  const count = (nx + 1) * (nz + 1)
  const position = new Float32Array(count * 3)
  const normal = new Float32Array(count * 3)
  const masks = new Float32Array(count)
  const e = (x1 - x0) / nx / 1.5
  let v = 0
  for (let j = 0; j <= nz; j++)
    for (let i = 0; i <= nx; i++, v++) {
      const x = x0 + ((x1 - x0) * i) / nx
      const z = z0 + ((z1 - z0) * j) / nz
      const gx = (height(x - e, z) - height(x + e, z)) / (2 * e)
      const gz = (height(x, z - e) - height(x, z + e)) / (2 * e)
      const l = Math.hypot(gx, 1, gz)
      position.set([x, height(x, z), z], v * 3)
      normal.set([gx / l, 1 / l, gz / l], v * 3)
      if (mask) masks[v] = mask(x, z)
    }
  const index = new Uint32Array(nx * nz * 6)
  let q = 0
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) {
      const a = j * (nx + 1) + i
      const b = a + nx + 1
      index.set([a, b, a + 1, b, b + 1, a + 1], q)
      q += 6
    }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(position, 3))
  geometry.setAttribute('normal', new THREE.BufferAttribute(normal, 3))
  if (mask) geometry.setAttribute('mask', new THREE.BufferAttribute(masks, 1))
  geometry.setIndex(new THREE.BufferAttribute(index, 1))
  return inkMesh(geometry, surface)
}

const at = new THREE.Object3D()

export function matrix(
  position: readonly [number, number, number],
  scale: number | readonly [number, number, number] = 1,
  rotation: readonly [number, number, number] = [0, 0, 0],
) {
  at.position.set(...position)
  at.rotation.set(...rotation)
  if (typeof scale === 'number') at.scale.setScalar(scale)
  else at.scale.set(...scale)
  at.updateMatrix()
  return at.matrix.clone()
}

export type Bank = {
  x: number
  y: number
  z: number
  size: number
  spread: number
}

export function clouds(
  banks: readonly Bank[],
  seed: number,
  surface: Surface,
  puffs = 22,
) {
  const rnd = random(seed)
  const matrices: THREE.Matrix4[] = []
  const centers: number[] = []
  banks.forEach((bank, n) => {
    const towers = [-0.62, 0, 0.6].map((u) => ({
      u: u + rnd() * 0.3 - 0.15,
      h: 0.45 + rnd() * 0.85,
    }))
    for (let i = 0; i < puffs; i++) {
      const u = (i / (puffs - 1)) * 2 - 1
      const envelope = towers.reduce(
        (top, t) => Math.max(top, t.h * Math.exp(-(((u - t.u) / 0.3) ** 2))),
        0.34 * (1 - u * u),
      )
      const climb = i % 3 === 0 ? 1 : rnd()
      const r =
        bank.size *
        (0.16 + 0.26 * envelope * (1.15 - climb * 0.5) + rnd() * 0.1) *
        (1 - 0.45 * Math.abs(u) ** 3)
      matrices.push(
        matrix(
          [
            bank.x + (u + (rnd() - 0.5) * 0.1) * bank.spread,
            bank.y + envelope * bank.size * climb,
            bank.z + (rnd() - 0.3) * bank.size * 0.5,
          ],
          [r * 1.12, r, r],
        ),
      )
      centers.push(bank.x, bank.y - bank.size * 0.1, bank.z, n)
    }
  })
  const geometry = new THREE.IcosahedronGeometry(1, 3)
  geometry.setAttribute(
    'bank',
    new THREE.InstancedBufferAttribute(new Float32Array(centers), 4),
  )
  const mesh = inkInstances(geometry, matrices, {
    hatch: 0,
    id: 40,
    shadeless: true,
    ...surface,
  })
  mesh.layers.set(1)
  return mesh
}

export function blossom() {
  const petals = [0, 1, 2, 3, 4].map((i) => {
    const g = new THREE.IcosahedronGeometry(1, 1)
    g.scale(0.62, 0.2, 0.42)
    g.translate(0.6, 0, 0)
    g.rotateZ(0.35)
    g.rotateY((i / 5) * Math.PI * 2)
    return g
  })
  return join(petals)
}

export function tuft(seed: number) {
  const rnd = random(seed)
  const blades = Array.from({ length: 6 }, () => {
    const g = new THREE.ConeGeometry(0.07, 0.7 + rnd() * 0.6, 3, 1)
    g.translate(0, 0.4, 0)
    g.rotateZ((rnd() - 0.5) * 1.1)
    g.rotateY(rnd() * 6)
    return g
  })
  return join(blades)
}

export function deodar(seed: number, tiers = 6) {
  const rnd = random(seed)
  const points: THREE.BufferGeometry[] = []
  for (let i = 0; i < tiers; i++) {
    const t = i / tiers
    const r = (1 - t) * 0.3 + 0.045
    const cone = new THREE.ConeGeometry(r, 0.26, 11, 1, true)
    const p = cone.getAttribute('position')
    for (let k = 0; k < p.count; k++) {
      if (p.getY(k) > 0) continue
      const a = Math.atan2(p.getZ(k), p.getX(k))
      const f = 1 + Math.sin(a * 5 + i * 2 + seed) * 0.16
      p.setXYZ(
        k,
        p.getX(k) * f,
        p.getY(k) - Math.abs(Math.sin(a * 2.5 + i)) * 0.045,
        p.getZ(k) * f,
      )
    }
    cone.translate((rnd() - 0.5) * 0.02, 0.24 + t * 0.72, 0)
    cone.computeVertexNormals()
    points.push(cone)
  }
  return join(points)
}

export function join(geometries: readonly THREE.BufferGeometry[]) {
  const position: number[] = []
  const normal: number[] = []
  const index: number[] = []
  for (const g of geometries) {
    const base = position.length / 3
    const p = g.getAttribute('position')
    const n = g.getAttribute('normal')
    for (let i = 0; i < p.count; i++) {
      position.push(p.getX(i), p.getY(i), p.getZ(i))
      normal.push(n.getX(i), n.getY(i), n.getZ(i))
    }
    const idx = g.getIndex()
    if (idx) for (let i = 0; i < idx.count; i++) index.push(base + idx.getX(i))
    else for (let i = 0; i < p.count; i++) index.push(base + i)
  }
  const out = new THREE.BufferGeometry()
  out.setAttribute('position', new THREE.Float32BufferAttribute(position, 3))
  out.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3))
  out.setIndex(index)
  return out
}

export function boulder(seed: number) {
  const g = new THREE.IcosahedronGeometry(1, 3)
  const p = g.getAttribute('position')
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)]
    const f = 0.72 + noise(x * 1.7 + seed, y * 1.7 + z * 1.3) * 0.55
    p.setXYZ(i, x * f, Math.max(-0.35, y * f), z * f)
  }
  g.computeVertexNormals()
  return g
}

export type Piece = { geometry: THREE.BufferGeometry; color: number }

export function assemble(pieces: readonly Piece[]) {
  const geometry = join(pieces.map((p) => p.geometry))
  const tint: number[] = []
  const part: number[] = []
  pieces.forEach(({ geometry: g, color }, i) => {
    const c = [
      ((color >> 16) & 255) / 255,
      ((color >> 8) & 255) / 255,
      (color & 255) / 255,
    ]
    for (let v = 0; v < g.getAttribute('position').count; v++) {
      tint.push(...c)
      part.push(i + 1)
    }
  })
  geometry.setAttribute('tint', new THREE.Float32BufferAttribute(tint, 3))
  geometry.setAttribute('part', new THREE.Float32BufferAttribute(part, 1))
  return geometry
}

export function block(
  size: readonly [number, number, number],
  position: readonly [number, number, number],
  rotation: readonly [number, number, number] = [0, 0, 0],
) {
  const g = new THREE.BoxGeometry(...size)
  g.applyMatrix4(matrix(position, 1, rotation))
  return g
}

export function gable(
  width: number,
  height: number,
  depth: number,
  position: readonly [number, number, number],
) {
  const shape = new THREE.Shape()
  shape.moveTo(-depth / 2, 0)
  shape.lineTo(depth / 2, 0)
  shape.lineTo(0, height)
  shape.closePath()
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: width,
    bevelEnabled: false,
  })
  g.translate(0, 0, -width / 2)
  g.rotateY(Math.PI / 2)
  g.translate(...position)
  return g
}
