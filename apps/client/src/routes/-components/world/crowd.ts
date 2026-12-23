import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

import { FLIGHT_DEPTH, random, TIER_H, wallAt } from './layout'

const TIERS_WITH_PEOPLE = [
  { tier: 2, gap: 0.95 },
  { tier: 3, gap: 0.62 },
  { tier: 4, gap: 0.8 },
  { tier: 5, gap: 1.3 },
  { tier: 6, gap: 2.4 },
]
const SIDES = [0, 1, 3]

export function crowdPlaces() {
  const rnd = random(12)
  const places: THREE.Matrix4[] = []
  for (const { tier, gap } of TIERS_WITH_PEOPLE)
    for (const side of SIDES) {
      const front = wallAt(tier) - FLIGHT_DEPTH - 0.24
      for (
        let u = -front + 0.6;
        u < front - 0.6;
        u += gap * (0.45 + rnd() * 1.1)
      ) {
        const size = 0.88 + rnd() * 0.16
        places.push(
          new THREE.Matrix4()
            .makeRotationY((side * Math.PI) / 2)
            .multiply(
              new THREE.Matrix4().makeTranslation(
                u,
                tier * TIER_H,
                -front + (rnd() - 0.5) * 0.2,
              ),
            )
            .multiply(new THREE.Matrix4().makeRotationY((rnd() - 0.5) * 2.2))
            .multiply(new THREE.Matrix4().makeScale(size, size, size)),
        )
      }
    }
  return places
}

export function personGeometry() {
  const profile = [
    [0.17, 0],
    [0.15, 0.4],
    [0.145, 0.8],
    [0.15, 1],
    [0.19, 1.24],
    [0.18, 1.32],
    [0.07, 1.385],
    [0, 1.39],
  ]
  const body = new THREE.LatheGeometry(
    profile.map(([x, y]) => new THREE.Vector2(x, y)),
    12,
  ).scale(1, 1, 0.68)
  const head = new THREE.SphereGeometry(1, 10, 8)
    .scale(0.082, 0.115, 0.095)
    .translate(0, 1.5, 0.015)
  const arms = [-1, 1].map((s) =>
    new THREE.CapsuleGeometry(0.042, 0.42, 2, 6)
      .rotateX(-0.5)
      .rotateZ(s * 0.12)
      .translate(s * 0.2, 1.05, 0.08),
  )
  return mergeGeometries([body, head, ...arms])
}
