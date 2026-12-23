export type Rect = { x: number; y: number; w: number; h: number }

export type Place = { x: number; y: number; face?: number }

export type Goal = { x: number; y: number; scale: number }

export type View = Rect & { pointer: Place | null; pressed: boolean }

export type Placing = {
  owners: number[]
  family: Uint8Array
  match: (owners: number[], places: Place[]) => Place[]
}

export type Formation = {
  rect: Rect
  count: number
  arrange?: (placing: Placing) => Place[]
  move?: (slot: number, time: number, goal: Goal) => void
  accepts?: (family: number, slot: number) => boolean
  raise?: (x: number, y: number, time: number) => number
  dirty?: boolean
  cheer?: boolean
}

export const inside = (r: Rect, x: number, y: number, pad: number) =>
  x > r.x - pad && x < r.x + r.w + pad && y > r.y - pad && y < r.y + r.h + pad

export const center = (r: Rect): Place => ({
  x: r.x + r.w / 2,
  y: r.y + r.h / 2,
})

export const random = (n: number) => {
  const s = Math.sin(n * 127.1 + 11.7) * 43758.5453
  return s - Math.floor(s)
}
