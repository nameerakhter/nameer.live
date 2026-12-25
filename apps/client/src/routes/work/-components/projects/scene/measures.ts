export const EYE_HEIGHT = 2.95
export const EYE = { rx: 1.52, ry: 1.1 }
export const WALL = { width: 4.8, top: 1.72, bottom: -1.92 }
export const ROLL = { z: -2.7, height: 1.9, aspect: 1.68 }
export const REST = 16
export const INSIDE = 2.3

export const CRANK = { x: 2.98, y: -0.42, z: 0.34, radius: 0.32 }
export const CRANK_POSES = 12
export const RUNNER = { x: 3.98, z: 0.16, scale: 1.92 }
export const REACH = {
  x: (RUNNER.x - CRANK.x) / RUNNER.scale,
  y: (EYE_HEIGHT + CRANK.y) / RUNNER.scale,
  radius: CRANK.radius / RUNNER.scale,
}
