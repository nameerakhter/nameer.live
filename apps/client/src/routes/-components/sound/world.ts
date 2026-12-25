import type { Place, Scatter } from './places'
import type { Sample } from './samples'

export type WorldPlace = Pick<Place, 'loops'> & {
  scatter?: Scatter<string>
  rare?: Scatter<string>
}

export type Motion = {
  file: string
  seconds: number
  level: number
}

export type BedColour = {
  voices?: readonly number[]
  strings?: number
  air?: number
}

export type WorldSound = {
  places: Readonly<Record<string, WorldPlace>>
  samples: Readonly<Record<string, Sample>>
  motions?: Readonly<Record<string, Motion>>
  bed?: BedColour
  paper?: number
}

export type Touch = {
  rate?: number
  level?: number
  pan?: number
  delay?: number
}

type Run = { amount: number; rate: number; fresh: boolean }

type WorldListener = {
  cue: (name: string, touch: Touch) => void
  note: (degree: number, force: number) => void
}

type Name<T> = Extract<keyof T, string>

export const attached = new Set<World>()

export class World<S extends WorldSound = WorldSound> {
  readonly runs = new Map<string, Run>()
  element: HTMLElement | undefined
  listener: WorldListener | undefined
  weights: Readonly<Record<string, number | undefined>> | undefined
  hushed = 0

  constructor(readonly load: () => Promise<S>) {}

  readonly attach = (element: HTMLElement | null) => {
    if (!element) return
    this.element = element
    attached.add(this)
    return () => {
      attached.delete(this)
      this.element = undefined
      this.weights = undefined
      this.hushed = 0
      this.runs.clear()
    }
  }

  cue(name: Name<S['samples']>, touch: Touch = {}) {
    this.listener?.cue(name, touch)
  }

  note(degree: number, force = 1) {
    this.listener?.note(degree, force)
  }

  blend(weights: Partial<Record<Name<S['places']>, number>> | undefined) {
    this.weights = weights
  }

  run(name: Name<NonNullable<S['motions']>>, amount: number, rate = 1) {
    this.runs.set(name, { amount, rate, fresh: true })
  }

  hush(amount: number) {
    this.hushed = amount
  }
}
