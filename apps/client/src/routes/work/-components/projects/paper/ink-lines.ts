import * as THREE from 'three'

import { noise } from '../../../../-components/story/math'

export type Line = {
  points: readonly number[]
  crease?: { axis: 'x' | 'y'; index: number }
  seam?: { axis: 'x' | 'y'; index: number }
}

const EDGE = 1.7
const FLAT_CREASE = 0.55
const TOWARDS_CAMERA = 1.3

export class InkLines {
  readonly geometry = new THREE.BufferGeometry()
  private readonly position: Float32Array
  private readonly strength: Float32Array
  private readonly weights: number[]
  private readonly here = new THREE.Vector3()
  private readonly ahead = new THREE.Vector3()
  private readonly behind = new THREE.Vector3()

  constructor(private readonly lines: readonly Line[]) {
    const count = lines.reduce((sum, line) => sum + line.points.length, 0)
    this.position = new Float32Array(count * 6)
    this.strength = new Float32Array(count * 2)
    this.weights = lines.map(() => 1)
    const index: number[] = []
    let base = 0
    for (const { points } of lines) {
      for (let i = 0; i < points.length - 1; i++) {
        const v = base + i * 2
        index.push(v, v + 1, v + 2, v + 1, v + 3, v + 2)
      }
      base += points.length * 2
    }
    this.geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(this.position, 3).setUsage(
        THREE.DynamicDrawUsage,
      ),
    )
    this.geometry.setAttribute(
      'strength',
      new THREE.BufferAttribute(this.strength, 1).setUsage(
        THREE.DynamicDrawUsage,
      ),
    )
    this.geometry.setIndex(index)
  }

  weigh(angles: { x: number[]; y: number[] }) {
    this.lines.forEach(({ crease, seam }, i) => {
      if (seam) {
        const open = Math.PI - Math.abs(angles[seam.axis][seam.index])
        this.weights[i] = Math.min(1, open * 5)
      }
      if (crease)
        this.weights[i] = Math.abs(
          Math.sin(angles[crease.axis][crease.index] / 2),
        )
    })
  }

  trace(
    source: Float32Array,
    camera: THREE.Vector3,
    matrix: THREE.Matrix4,
    boil: number,
  ) {
    const { here, ahead, behind, position, strength } = this
    let v = 0
    this.lines.forEach(({ points, crease }, n) => {
      const weight = this.weights[n]
      const base = crease ? FLAT_CREASE + (EDGE - FLAT_CREASE) * weight : EDGE
      const alpha = crease ? Math.min(1, 0.26 + weight * 1.6) : weight
      points.forEach((point, i) => {
        here.fromArray(source, point * 3).applyMatrix4(matrix)
        ahead
          .fromArray(source, points[Math.min(i + 1, points.length - 1)] * 3)
          .applyMatrix4(matrix)
        behind
          .fromArray(source, points[Math.max(i - 1, 0)] * 3)
          .applyMatrix4(matrix)
        const depth = camera.z - here.z
        const spanA = camera.z / (camera.z - ahead.z)
        const spanB = camera.z / (camera.z - behind.z)
        const dx = ahead.x * spanA - behind.x * spanB
        const dy = ahead.y * spanA - behind.y * spanB
        const length = Math.hypot(dx, dy) || 1
        const press = 0.72 + noise(i * 0.45 + n * 19, boil * 7.3) * 0.7
        const shift = (noise(i * 0.3 + n * 31, boil * 3.1 + 50) - 0.5) * 1.5
        const scale = depth / camera.z
        const pull = TOWARDS_CAMERA / depth
        const cx = here.x + (camera.x - here.x) * pull
        const cy = here.y + (camera.y - here.y) * pull
        const cz = here.z + depth * pull
        for (const side of [1, -1]) {
          const out = (base * press * side + shift) * scale
          position[v * 3] = cx - (dy / length) * out
          position[v * 3 + 1] = cy + (dx / length) * out
          position[v * 3 + 2] = cz
          strength[v] = alpha
          v++
        }
      })
    })
    this.geometry.getAttribute('position').needsUpdate = true
    this.geometry.getAttribute('strength').needsUpdate = true
  }

  dispose() {
    this.geometry.dispose()
  }
}
