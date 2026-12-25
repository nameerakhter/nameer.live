import { Ambience } from './ambience'
import type { Bed } from './bed'
import type { Mixer } from './mixer'
import type { Moments } from './moments'
import { MotionLoop } from './motion-loop'
import type { Scatter } from './places'
import type { SampleShelf } from './samples'
import type { Touch, World, WorldSound } from './world'

const EASE = 0.4
const STALE = 0.2
const HUSH = 0.7
const AHEAD = 0.12
const NOTE_GAP = 0.15

type Studio = {
  context: AudioContext
  mixer: Mixer
  shelf: SampleShelf
  bed: Bed
  moments: Moments
}

export class WorldPlayer {
  presence = 0
  sound: WorldSound | undefined
  private readonly ambiences = new Map<string, Ambience>()
  private readonly loops = new Map<string, MotionLoop>()
  private readonly levels = new Map<string, number>()
  private readonly ages = new Map<string, number>()
  private readonly due = new Map<Scatter<string>, number>()
  private noted = -Infinity
  private scrolled: Record<string, number> = {}
  private loading = false

  constructor(
    readonly world: World,
    private readonly studio: Studio,
  ) {}

  clear() {
    this.presence = 0
    this.scrolled = {}
  }

  place(name: string | undefined, weight: number) {
    this.presence += weight
    if (name) this.scrolled[name] = (this.scrolled[name] ?? 0) + weight
  }

  listen(on: boolean) {
    this.due.clear()
    this.world.listener = on ? { cue: this.hear, note: this.note } : undefined
  }

  async prepare() {
    if (this.loading) return
    this.loading = true
    const { context, mixer, shelf } = this.studio
    try {
      const sound = await this.world.load()
      for (const [name, place] of Object.entries(sound.places))
        this.ambiences.set(name, new Ambience(context, mixer, shelf, place))
      for (const [name, motion] of Object.entries(sound.motions ?? {})) {
        this.loops.set(name, new MotionLoop(context, mixer, shelf, motion))
        void shelf.load(motion.file)
      }
      for (const { files } of Object.values(sound.samples))
        files.forEach((file) => void shelf.load(file))
      this.sound = sound
    } catch {
      this.loading = false
    }
  }

  tick(delta: number) {
    if (!this.sound) return
    const ease = 1 - Math.exp(-delta / EASE)
    for (const [name, ambience] of this.ambiences) {
      const before = this.levels.get(name) ?? 0
      const target = this.target(name)
      const next = before + (target - before) * ease
      const level = target === 0 && next < 0.002 ? 0 : next
      this.levels.set(name, level)
      ambience.tick(level)
      this.scatter(name, level)
    }
    for (const [name, loop] of this.loops) this.move(name, loop, delta)
  }

  dispose() {
    this.listen(false)
    this.ambiences.forEach((ambience) => ambience.tick(0))
    this.loops.forEach((loop) => loop.stop())
  }

  answers(cue: string) {
    if (this.presence < 0.5 || !this.sound?.samples[cue]) return false
    this.hear(cue)
    return true
  }

  private target(name: string) {
    const { weights, hushed } = this.world
    const open = 1 - hushed
    if (weights) return open * this.presence * (weights[name] ?? 0)
    if (Object.keys(this.scrolled).length)
      return open * (this.scrolled[name] ?? 0)
    const [first] = this.ambiences.keys()
    return name === first ? open * this.presence : 0
  }

  private move(name: string, loop: MotionLoop, delta: number) {
    const run = this.world.runs.get(name)
    const age = run?.fresh ? 0 : (this.ages.get(name) ?? 0) + delta
    this.ages.set(name, age)
    if (run) run.fresh = false
    const live = run && age < STALE
    loop.tick(live ? run.amount * this.strength() : 0, run?.rate ?? 1, delta)
  }

  private scatter(name: string, level: number) {
    const place = this.sound?.places[name]
    const now = this.studio.context.currentTime
    for (const plan of [place?.scatter, place?.rare]) {
      if (!plan) continue
      if (level < 0.5) {
        this.due.delete(plan)
        continue
      }
      const [low, high] = plan.every
      const wait = low + Math.random() * (high - low)
      const due = this.due.get(plan)
      if (due === undefined) this.due.set(plan, now + wait / 2)
      else if (now + AHEAD > due) {
        const cue = plan.cues[Math.floor(Math.random() * plan.cues.length)]
        this.hear(cue, { delay: Math.max(0, due - now) })
        this.due.set(plan, Math.max(now, due) + wait)
      }
    }
  }

  private strength() {
    return this.presence * (1 - HUSH * this.world.hushed)
  }

  private readonly hear = (name: string, touch: Touch = {}) => {
    const sample = this.sound?.samples[name]
    if (!sample || this.presence < 0.12) return
    const { context, moments } = this.studio
    const at = context.currentTime + (touch.delay ?? 0)
    void moments.play(sample, this.strength(), at, touch)
  }

  private readonly note = (degree: number, force: number) => {
    const now = this.studio.context.currentTime
    if (this.presence < 0.12 || this.world.hushed > 0.5) return
    if (now - this.noted < NOTE_GAP) return
    this.noted = now
    this.studio.bed.play(degree, force * this.presence)
  }
}
