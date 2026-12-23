type Point = { x: number; z: number }

export type Layout = {
  portrait: boolean
  width: number
  height: number
  pixels: number
  name: Point & { width: number; height: number }
  target: Point
  seal: Point
  aside: Point
}

export type Heading = Point & { width: number }

export type Place = Point & { width: number; turn: number }

export const LANDSCAPE: Layout = {
  portrait: false,
  width: 16.4,
  height: 8.8,
  pixels: 4096,
  name: { x: 0.2, z: -1.72, width: 14.6, height: 4.56 },
  target: { x: 6.05, z: 2.0 },
  seal: { x: 0.35, z: 2.5 },
  aside: { x: 9.6, z: -0.6 },
}

export const PORTRAIT: Layout = {
  portrait: true,
  width: 8.6,
  height: 12.6,
  pixels: 3072,
  name: { x: 0.1, z: -3.3, width: 7.9, height: 4.4 },
  target: { x: 2.5, z: 3.95 },
  seal: { x: -2.3, z: 5.15 },
  aside: { x: 3.2, z: 7.25 },
}

export function placeLeadPrints([first, second]: number[], { portrait }: Layout): Place[] {
  if (portrait) {
    return [
      { x: -0.4, z: 2.6, width: 5.2, turn: -0.03 },
      { x: 1.6, z: 4.6, width: second < 1 ? 1.7 : second < 1.3 ? 2.6 : 4.4, turn: 0.05 },
    ]
  }
  const tall = second < 1.3
  return [
    { x: 3.55, z: -1.95, width: Math.min(6.9, first * 3.9), turn: -0.028 },
    { x: tall ? 5.3 : 4.35, z: tall ? 1.4 : 2.1, width: second < 1 ? 2.6 : tall ? 3.7 : 5.2, turn: 0.045 },
  ]
}

export function placePrints(aspects: number[], { portrait }: Layout): { places: Place[]; seal: Point; heading: Heading } {
  const wide = aspects.every((aspect) => aspect > 1.4)
  const [first, second] = aspects
  if (portrait) {
    const heading = { x: -3.55, z: -5.25, width: 7.4 }
    if (aspects.length > 2) {
      return {
        places: aspects.map((aspect, i) => ({
          x: i % 2 ? 1.95 : -1.95,
          z: (i < 2 ? -2 : 2.8) + (i % 2) * 0.35,
          width: Math.min(3.6, aspect * 4.3),
          turn: [-0.035, 0.03, 0.025, -0.03][i],
        })),
        heading,
        seal: { x: aspects.length === 4 ? 0 : 1.9, z: aspects.length === 4 ? 5.2 : 3.6 },
      }
    }
    if (!second) return { places: [{ x: 0, z: -1.6, width: Math.min(7.7, first * 6), turn: -0.02 }], heading, seal: { x: 1.9, z: 3 } }
    return {
      places: [
        { x: wide ? -0.15 : -1.3, z: wide ? -2.3 : -1.95, width: Math.min(7.5, first * (wide ? 4.6 : 3.9)), turn: -0.025 },
        { x: wide ? 0.15 : 0.95, z: wide ? 2.25 : 2.45, width: Math.min(wide ? 7.5 : 6.2, second * (wide ? 4.6 : 3.9)), turn: 0.022 },
      ],
      heading,
      seal: second < 1.4 ? { x: -2.6, z: 4.7 } : { x: 2.4, z: 5.15 },
    }
  }
  const heading = { x: -7.45, z: -3.2, width: 11 }
  if (aspects.length > 2) {
    const gap = aspects.length === 4 ? 3.75 : 4.1
    return {
      places: aspects.map((aspect, i) => ({
        x: (i - (aspects.length - 1) / 2) * gap - (aspects.length === 3 ? 1.6 : 0),
        z: 0.75 + (i % 2) * 0.25,
        width: Math.min(3.6, aspect * 6.4),
        turn: [-0.03, 0.02, -0.015, 0.035][i],
      })),
      heading,
      seal: aspects.length === 4 ? { x: 5.9, z: -2.9 } : { x: 6.1, z: 1.4 },
    }
  }
  if (!second) return { places: [{ x: 1.7, z: 0.35, width: Math.min(11.6, first * 6.6), turn: -0.012 }], heading, seal: { x: -5.9, z: 2.4 } }
  if (wide) {
    return {
      places: [
        { x: -3.3, z: -1.75, width: 8.7, turn: -0.022 },
        { x: 3.45, z: 1.55, width: 8.9, turn: 0.024 },
      ],
      heading: { x: 1.65, z: -3.1, width: 6 },
      seal: { x: -3.9, z: 2.65 },
    }
  }
  return {
    places: [
      { x: -3.2, z: 0.75, width: first * 5.7, turn: -0.022 },
      { x: 4.1, z: 0.85, width: Math.min(7.7, second * 5.7), turn: 0.024 },
    ],
    heading,
    seal: { x: 6.5, z: -2.95 },
  }
}
