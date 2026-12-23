export const FAMILY = { red: 0, yellow: 1, blue: 2, white: 3 } as const

export const LOOK = 8

const FAMILIES = [
  ['#e5251f', '#d81159', '#f0436b', '#b3123c', '#f2572b'],
  ['#ffc71f', '#ffdd55', '#f79a12', '#ffb000'],
  ['#1746c8', '#0f7fd6', '#17327e', '#28a9d8', '#3b2fae'],
  ['#fffaf0', '#f7efe2', '#e9f1f4', '#ffffff'],
].map((family) => family.map(toRgb))

const LOWERS = [
  '#1d2347',
  '#2b2b33',
  '#3f3a55',
  '#f3eadb',
  '#5b2333',
  '#174a4a',
  '#7a5a3a',
].map(toRgb)

const SKIRT = 1
const UMBRELLA = 2
const BAG = 4

export const dress = (look: Float32Array, i: number, family: number) => {
  const tones = FAMILIES[family]
  const skirt = Math.random() < 0.36
  const umbrella = Math.random() < 0.022
  const bag = !skirt && Math.random() < 0.2
  look.set(pick(tones), i * LOOK)
  look[i * LOOK + 3] =
    (skirt ? SKIRT : 0) + (umbrella ? UMBRELLA : 0) + (bag ? BAG : 0)
  look.set(pick(skirt ? tones : LOWERS), i * LOOK + 4)
  look[i * LOOK + 7] = Math.random()
}

export const dressLead = (look: Float32Array) => {
  look.set(FAMILIES[FAMILY.red][0], 0)
  look[3] = 0
  look.set(LOWERS[0], 4)
  look[7] = 0.13
}

const pick = <T>(list: T[]) => list[Math.floor(Math.random() * list.length)]

function toRgb(hex: string) {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}
