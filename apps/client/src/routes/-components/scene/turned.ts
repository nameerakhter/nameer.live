import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

import type { Turn } from './handles'

export function turnGeometry(turns: readonly Turn[], around: number, samples = 26) {
  let y = 0
  const parts = turns.map(([height, bottom, top, round, color], index) => {
    const last = index === turns.length - 1
    const points: THREE.Vector2[] = []
    const shade: number[] = []
    for (let i = 0; i <= samples; i++) {
      const t = (1 - Math.cos((i / samples) * Math.PI)) / 2
      const edge = Math.abs(2 * t - 1)
      const swell = Math.pow(Math.max(1 - Math.pow(edge, round), 0), 1 / round)
      const base = bottom + (top - bottom) * t
      points.push(new THREE.Vector2(base * swell, y + height * t))
      shade.push(0.42 + 0.58 * Math.pow(Math.max(1 - Math.pow(edge, 7), 0), 0.7))
    }
    if (last) shade.fill(1, Math.ceil(samples / 2))
    y += height * (last ? 1 : 0.985)
    const geometry = new THREE.LatheGeometry(points, around)
    const tint = new THREE.Color(color)
    const count = geometry.attributes.position.count
    const colors = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const s = shade[i % points.length]
      colors.set([tint.r * s, tint.g * s, tint.b * s], i * 3)
    }
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    return geometry
  })
  return mergeGeometries(parts)
}

