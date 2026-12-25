import { clamp, smooth } from '../../../../-components/story/math'

export type Fold = 'flat' | 'half' | 'zigzag' | 'roll' | 'letter' | 'gate'

export type AxisPlan = { fold: Fold; panels: number }

type Crease = { at: number; turn: number; radius: number; order: number }

export type Axis = {
  length: number
  anchor: readonly [number, number]
  creases: readonly Crease[]
  samples: Float32Array
}

export type Curve = {
  along: Float32Array
  lift: Float32Array
  slope: Float32Array
}

const GAP = 2
const CREASE_STEPS = 6
const PANEL_STEPS = 14
const RESIDUE = 0.2

export function makeAxis(
  { fold, panels }: AxisPlan,
  length: number,
  inside: number,
): Axis {
  const creases = plan(fold, panels, length).map((crease) => ({
    ...crease,
    radius: crease.radius + inside,
  }))
  const edges = [0, ...creases.map(({ at }) => at), length]
  const held = creases.findIndex(({ at }) => at > length / 2 - 1)
  const anchor =
    fold === 'gate' || fold === 'letter'
      ? ([edges[held], edges[held + 1]] as const)
      : ([0, edges[1]] as const)
  return { length, anchor, creases, samples: sample(edges, creases) }
}

function plan(fold: Fold, panels: number, length: number): Crease[] {
  const step = length / panels
  switch (fold) {
    case 'flat':
      return []
    case 'half':
      return [{ at: length / 2, turn: 1, radius: GAP, order: 0 }]
    case 'gate':
      return [
        { at: length / 4, turn: 1, radius: GAP, order: 0 },
        { at: length * 0.75, turn: 1, radius: GAP, order: 0.35 },
      ]
    case 'letter':
      return [
        { at: length / 3, turn: 1, radius: GAP * 2, order: 0 },
        { at: (length * 2) / 3, turn: 1, radius: GAP, order: 0.7 },
      ]
    case 'zigzag':
      return Array.from({ length: panels - 1 }, (_, i) => ({
        at: step * (i + 1),
        turn: i % 2 ? -1 : 1,
        radius: GAP,
        order: (panels - 2 - i) / (panels - 1),
      }))
    case 'roll':
      return Array.from({ length: panels - 1 }, (_, i) => ({
        at: step * (i + 1),
        turn: 1,
        radius: GAP * (panels - 1 - i),
        order: i / (panels - 1),
      }))
  }
}

function sample(edges: readonly number[], creases: readonly Crease[]) {
  const points: number[] = []
  edges.slice(1).forEach((end, i) => {
    const from = i ? edges[i] + half(creases[i - 1]) : 0
    const to = creases[i] ? end - half(creases[i]) : end
    for (let k = 0; k <= PANEL_STEPS; k++)
      points.push(from + ((to - from) * k) / PANEL_STEPS)
    if (creases[i])
      for (let k = 1; k < CREASE_STEPS; k++)
        points.push(to + (half(creases[i]) * 2 * k) / CREASE_STEPS)
  })
  return new Float32Array(points)
}

const half = (crease: Crease) => (crease.radius * Math.PI) / 2

export function openness(order: number, progress: number, spread: number) {
  const t = clamp((progress - order * spread) / (1 - spread))
  const swing = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2
  return swing + Math.sin(clamp((t - 0.72) / 0.28) * Math.PI) * 0.035
}

export function creaseAngle(crease: Crease, progress: number, press: number) {
  const open = openness(crease.order, progress, 0.42)
  const memory = RESIDUE * smooth(0.6, 1, open) * (1 - press)
  return crease.turn * (Math.PI * (1 - open) + memory)
}

export function foldAxis(
  axis: Axis,
  angles: readonly number[],
  bends: readonly number[],
): Curve {
  const { samples, anchor } = axis
  const count = samples.length
  const curve = {
    along: new Float32Array(count),
    lift: new Float32Array(count),
    slope: new Float32Array(count),
  }
  const middle = (anchor[0] + anchor[1]) / 2
  const start = samples.findIndex((s) => s >= middle)
  for (const direction of [1, -1]) {
    let slope = 0
    let along = middle
    let lift = 0
    let at = middle
    for (
      let i = direction > 0 ? start : start - 1;
      i >= 0 && i < count;
      i += direction
    ) {
      const step = Math.abs(samples[i] - at)
      const turn = turning(axis, (samples[i] + at) / 2, angles, bends) * step
      const mean = slope + turn / 2
      along += Math.cos(mean) * step * direction
      lift += Math.sin(mean) * step
      slope += turn
      at = samples[i]
      curve.along[i] = along
      curve.lift[i] = lift
      curve.slope[i] = slope * direction
    }
  }
  return curve
}

function turning(
  { creases, anchor, length }: Axis,
  at: number,
  angles: readonly number[],
  bends: readonly number[],
) {
  for (let i = 0; i < creases.length; i++)
    if (Math.abs(at - creases[i].at) < half(creases[i]))
      return angles[i] / (half(creases[i]) * 2)
  if (at > anchor[0] && at < anchor[1]) return 0
  const next = creases.findIndex((crease) => crease.at > at)
  const from =
    next === 0 ? 0 : creases[(next < 0 ? creases.length : next) - 1].at
  const to = next < 0 ? length : creases[next].at
  const hinge = at < anchor[0] ? next : (next < 0 ? creases.length : next) - 1
  const u = (at - from) / (to - from)
  return (bends[hinge] * 6 * u * (1 - u)) / (to - from)
}

export const FOLDED = (axis: Axis) => axis.creases.map((c) => c.turn * Math.PI)

export const EVEN = (axis: Axis) => axis.creases.map(() => 0)
