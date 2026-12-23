import { FIRST_LAMP, type Lamp } from './layout'

const PEOPLE_PER_LAMP = 1000

export function createPeopleCounter(lamps: Lamp[]) {
  const [x, y, z] = FIRST_LAMP
  const reach = lamps
    .map(
      (lamp) =>
        Math.hypot(lamp.x - x, lamp.y - y - 0.12, lamp.z - z - 0.05) +
        hash(lamp.x * 3.1 + lamp.y, lamp.z * 3.1 + lamp.y) * 5,
    )
    .sort((a, b) => a - b)
  return (radius: number) => {
    let low = 0
    let high = reach.length
    while (low < high) {
      const mid = (low + high) >> 1
      if (reach[mid] < radius) low = mid + 1
      else high = mid
    }
    return low * PEOPLE_PER_LAMP
  }
}

function hash(px: number, py: number) {
  const fract = (v: number) => v - Math.floor(v)
  let a = fract(px * 0.1031)
  let b = fract(py * 0.1031)
  let c = fract(px * 0.1031)
  const d = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33)
  a += d
  b += d
  c += d
  return fract((a + b) * c)
}
