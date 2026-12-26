import * as THREE from 'three'

import {
  type Axis,
  type AxisPlan,
  type Curve,
  EVEN,
  FOLDED,
  foldAxis,
  makeAxis,
} from './folds'
import { InkLines, type Line } from './ink-lines'

export type FoldPlan = { x: AxisPlan; y: AxisPlan; first: 'x' | 'y' }

export type Pose = {
  angles: { x: number[]; y: number[] }
  bends: { x: number[]; y: number[] }
}

export class Sheet {
  readonly geometry = new THREE.BufferGeometry()
  readonly lines: InkLines
  readonly x: Axis
  readonly y: Axis
  readonly packet: { x: number; y: number; width: number; height: number }
  private readonly position: Float32Array
  private readonly normal: Float32Array
  private readonly columns: number
  private readonly rows: number

  constructor(
    readonly width: number,
    readonly height: number,
    private readonly plan: FoldPlan,
  ) {
    const { first } = plan
    const inner = makeAxis(plan[first], first === 'x' ? width : height, 0)
    const thickness = Math.max(
      ...foldAxis(inner, FOLDED(inner), EVEN(inner)).lift,
    )
    const second = first === 'x' ? 'y' : 'x'
    const outer = makeAxis(
      plan[second],
      second === 'x' ? width : height,
      thickness,
    )
    this.x = first === 'x' ? inner : outer
    this.y = first === 'x' ? outer : inner
    this.columns = this.x.samples.length
    this.rows = this.y.samples.length
    const count = this.columns * this.rows
    this.position = new Float32Array(count * 3)
    this.normal = new Float32Array(count * 3)
    this.packet = {
      x: this.x.anchor[0],
      y: this.y.anchor[0],
      width: this.x.anchor[1] - this.x.anchor[0],
      height: this.y.anchor[1] - this.y.anchor[0],
    }
    this.build()
    this.lines = new InkLines(this.outline())
    this.place({
      angles: { x: FOLDED(this.x), y: FOLDED(this.y) },
      bends: { x: EVEN(this.x), y: EVEN(this.y) },
    })
    this.findFace()
  }

  place({ angles, bends }: Pose) {
    const x = foldAxis(this.x, angles.x, bends.x)
    const y = foldAxis(this.y, angles.y, bends.y)
    if (this.plan.first === 'x') this.combine(x, y, true)
    else this.combine(y, x, false)
    this.geometry.getAttribute('position').needsUpdate = true
    this.geometry.getAttribute('normal').needsUpdate = true
  }

  ink(camera: THREE.Vector3, matrix: THREE.Matrix4, boil: number) {
    this.lines.trace(this.position, camera, matrix, boil)
  }

  middle() {
    const { position } = this
    const low = [Infinity, Infinity]
    const high = [-Infinity, -Infinity]
    for (let i = 0; i < position.length; i += 3)
      for (const axis of [0, 1]) {
        low[axis] = Math.min(low[axis], position[i + axis])
        high[axis] = Math.max(high[axis], position[i + axis])
      }
    return new THREE.Vector3((low[0] + high[0]) / 2, (low[1] + high[1]) / 2, 0)
  }

  nearest(matrix: THREE.Matrix4) {
    let z = -Infinity
    this.eachPoint(matrix, (point) => (z = Math.max(z, point.z)))
    return z
  }

  seen(matrix: THREE.Matrix4, camera: number) {
    const box = { left: Infinity, right: -Infinity, top: -Infinity }
    this.eachPoint(matrix, ({ x, y, z }) => {
      const scale = camera / (camera - z)
      box.left = Math.min(box.left, x * scale)
      box.right = Math.max(box.right, x * scale)
      box.top = Math.max(box.top, y * scale)
    })
    return box
  }

  private eachPoint(
    matrix: THREE.Matrix4,
    visit: (point: THREE.Vector3) => void,
  ) {
    const point = new THREE.Vector3()
    for (let i = 0; i < this.position.length; i += 3)
      visit(point.fromArray(this.position, i).applyMatrix4(matrix))
  }

  dispose() {
    this.geometry.dispose()
    this.lines.dispose()
  }

  private combine(inner: Curve, outer: Curve, innerIsX: boolean) {
    const { position, normal, columns, rows, width, height } = this
    for (let row = 0; row < rows; row++)
      for (let column = 0; column < columns; column++) {
        const i = innerIsX ? column : row
        const o = innerIsX ? row : column
        const at = (row * columns + column) * 3
        const cosI = Math.cos(inner.slope[i])
        const sinI = Math.sin(inner.slope[i])
        const cosO = Math.cos(outer.slope[o])
        const sinO = Math.sin(outer.slope[o])
        const a = inner.along[i]
        const b = outer.along[o] - sinO * inner.lift[i]
        const z = outer.lift[o] + cosO * inner.lift[i]
        position[at] = (innerIsX ? a : b) - width / 2
        position[at + 1] = height / 2 - (innerIsX ? b : a)
        position[at + 2] = z
        const na = -sinI
        const nb = -sinO * cosI
        normal[at] = innerIsX ? na : nb
        normal[at + 1] = -(innerIsX ? nb : na)
        normal[at + 2] = cosO * cosI
      }
  }

  private build() {
    const { columns, rows, geometry } = this
    const uv = new Float32Array(columns * rows * 2)
    const index = new Uint32Array((columns - 1) * (rows - 1) * 6)
    let q = 0
    for (let row = 0; row < rows; row++)
      for (let column = 0; column < columns; column++) {
        const at = row * columns + column
        uv[at * 2] = this.x.samples[column] / this.width
        uv[at * 2 + 1] = 1 - this.y.samples[row] / this.height
        if (row === rows - 1 || column === columns - 1) continue
        const below = at + columns
        index.set([at, below, at + 1, below, below + 1, at + 1], q)
        q += 6
      }
    geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(this.position, 3).setUsage(
        THREE.DynamicDrawUsage,
      ),
    )
    geometry.setAttribute(
      'normal',
      new THREE.BufferAttribute(this.normal, 3).setUsage(
        THREE.DynamicDrawUsage,
      ),
    )
    geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
    geometry.setIndex(new THREE.BufferAttribute(index, 1))
  }

  private findFace() {
    const { columns, rows, position, packet } = this
    const left = packet.x - this.width / 2
    const top = this.height / 2 - packet.y
    const face = new Float32Array(columns * rows * 3)
    const highest = new Map<string, number>()
    const cell = (at: number) => {
      const x = Math.floor(((position[at] - left) / packet.width) * 8)
      const y = Math.floor(((top - position[at + 1]) / packet.height) * 8)
      return `${x},${y}`
    }
    for (let at = 0; at < position.length; at += 3) {
      const key = cell(at)
      highest.set(key, Math.max(highest.get(key) ?? 0, position[at + 2]))
    }
    for (let i = 0; i < columns * rows; i++) {
      const at = i * 3
      face[at] = (position[at] - left) / packet.width
      face[at + 1] = 1 - (top - position[at + 1]) / packet.height
      const under = (highest.get(cell(at)) ?? 0) - position[at + 2]
      face[at + 2] = under < 1.2 ? 1 : 0
    }
    this.geometry.setAttribute('face', new THREE.BufferAttribute(face, 3))
  }

  private outline(): Line[] {
    const { columns, rows, x, y } = this
    const row = (r: number) =>
      Array.from({ length: columns }, (_, c) => r * columns + c)
    const column = (c: number) =>
      Array.from({ length: rows }, (_, r) => r * columns + c)
    const nearest = (axis: Axis, at: number) =>
      axis.samples.reduce(
        (best, s, i) =>
          Math.abs(s - at) < Math.abs(axis.samples[best] - at) ? i : best,
        0,
      )
    const seam = (axis: 'x' | 'y', index: number) =>
      this.plan[axis].fold === 'gate' ? { axis, index } : undefined
    return [
      { points: row(0), seam: seam('y', 0) },
      { points: row(rows - 1), seam: seam('y', 1) },
      { points: column(0), seam: seam('x', 0) },
      { points: column(columns - 1), seam: seam('x', 1) },
      ...x.creases.map((crease, index) => ({
        points: column(nearest(x, crease.at)),
        crease: { axis: 'x' as const, index },
      })),
      ...y.creases.map((crease, index) => ({
        points: row(nearest(y, crease.at)),
        crease: { axis: 'y' as const, index },
      })),
    ]
  }
}
