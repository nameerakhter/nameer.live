import type { ShotName } from '../story/player'

import { Ambience } from './ambience'
import { Bed } from './bed'
import { type Cue, type CuePlace, onCue } from './cues'
import { type Mixer, createMixer, glide } from './mixer'
import { Moments } from './moments'
import { Paper } from './paper'
import { PLACES, type Scatter } from './places'
import { SAMPLES, SampleShelf } from './samples'
import { attached } from './world'
import { WorldPlayer } from './world-player'

const NAMES = Object.keys(PLACES) as ShotName[]
const VOLUME = 0.7
const BED_LEVEL = 0.22
const BED_DIP = 0.36
const DIALOG_HUSH = 0.15
const HUSH = 0.18
const AHEAD = 0.12

type Section = { top: number; name?: ShotName; mark?: WorldMark }

type WorldMark = { player: WorldPlayer; place: string | undefined }

export class SoundEngine {
  private readonly mixer: Mixer
  private readonly shelf: SampleShelf
  private readonly bed: Bed
  private readonly paper: Paper
  private readonly ambiences: Record<ShotName, Ambience>
  private readonly resizer = new ResizeObserver(() => this.measure())
  private readonly moments: Moments
  private worlds: WorldPlayer[] = []
  private readonly due = new Map<Scatter, number>()
  private weights: Partial<Record<ShotName, number>> = {}
  private sections: Section[] = []
  private height = 1
  private scroll = window.scrollY
  private last = 0
  private shown = -1
  private request = 0
  private sleep = 0
  private on = false

  constructor(private readonly context: AudioContext) {
    this.mixer = createMixer(context)
    this.shelf = new SampleShelf(context)
    this.bed = new Bed(context, this.mixer, this.shelf)
    this.paper = new Paper(context, this.mixer, this.shelf)
    this.moments = new Moments(context, this.mixer, this.shelf)
    const { mixer, shelf } = this
    this.ambiences = Object.fromEntries(
      NAMES.map((name) => [
        name,
        new Ambience(context, mixer, shelf, PLACES[name]),
      ]),
    ) as Record<ShotName, Ambience>
    document.addEventListener('visibilitychange', this.listen)
  }

  start() {
    this.on = true
    this.resizer.observe(document.body)
    this.measure()
    this.listen()
  }

  stop() {
    this.on = false
    this.resizer.disconnect()
    this.listen()
  }

  dispose() {
    this.stop()
    document.removeEventListener('visibilitychange', this.listen)
    window.clearTimeout(this.sleep)
    this.worlds.forEach((player) => player.dispose())
    window.setTimeout(() => void this.context.close(), 700)
  }

  private readonly listen = () => {
    const awake = this.on && !document.hidden
    window.clearTimeout(this.sleep)
    window.cancelAnimationFrame(this.request)
    onCue(awake ? this.hear : undefined)
    this.worlds.forEach((player) => player.listen(awake))
    const { gain } = this.mixer.master
    if (awake) {
      this.scroll = window.scrollY
      this.shown = -1
      this.due.clear()
      void this.context.resume()
      gain.setTargetAtTime(VOLUME, this.context.currentTime, 0.5)
      this.request = window.requestAnimationFrame(this.tick)
      return
    }
    gain.setTargetAtTime(0, this.context.currentTime, 0.09)
    this.sleep = window.setTimeout(() => void this.context.suspend(), 700)
  }

  private measure() {
    this.height = window.innerHeight
    const top = (element: HTMLElement) =>
      element.getBoundingClientRect().top + window.scrollY
    const shots = document.querySelectorAll<HTMLElement>('[data-shot]')
    this.sections = [...shots].map((element) => ({
      name: element.dataset.shot as ShotName,
      top: top(element),
    }))
    for (const player of this.worlds) {
      const { element } = player.world
      if (!element) continue
      const marks = [...element.querySelectorAll<HTMLElement>('[data-place]')]
      const starts = marks.length ? marks : [element]
      for (const start of starts)
        this.sections.push({
          top: top(start),
          mark: { player, place: start.dataset.place },
        })
    }
    this.sections.sort((a, b) => a.top - b.top)
  }

  private meet() {
    const known = this.worlds.filter(({ world }) => attached.has(world))
    if (known.length === this.worlds.length && known.length === attached.size)
      return
    const { context, mixer, shelf, bed, moments } = this
    const studio = { context, mixer, shelf, bed, moments }
    const gone = this.worlds.filter((player) => !known.includes(player))
    gone.forEach((player) => player.dispose())
    const met = [...attached]
      .filter((world) => !known.some((player) => player.world === world))
      .map((world) => new WorldPlayer(world, studio))
    met.forEach((player) => player.listen(true))
    this.worlds = [...known, ...met]
    this.shown = -1
    this.measure()
  }

  private readonly tick = (time: number) => {
    this.request = window.requestAnimationFrame(this.tick)
    const delta = Math.min(0.1, Math.max(0.004, (time - this.last) / 1000))
    this.last = time
    const { scrollY } = window
    this.meet()
    const { worlds } = this
    const hush = worlds.reduce(
      (most, { world, presence }) => Math.max(most, world.hushed * presence),
      0,
    )
    const rustle = worlds.reduce(
      (sum, { sound, presence }) => sum + presence * ((sound?.paper ?? 1) - 1),
      1 - hush,
    )
    const screens = (scrollY - this.scroll) / this.height
    this.paper.tick(screens, delta, Math.max(0, rustle))
    this.scroll = scrollY
    const calm = this.weigh()
    const quiet = 1 - (1 - HUSH) * hush
    const level = BED_LEVEL * (1 - BED_DIP * calm) * quiet
    glide(this.mixer.bed.gain, level, 0.5)
    for (const name of NAMES) this.ambiences[name].tick(this.weights[name] ?? 0)
    const hushed = document.querySelector('[data-hush]') !== null
    glide(this.mixer.scene.gain, hushed ? DIALOG_HUSH : 1, 0.4)
    if (!hushed) this.scatter()
    worlds.forEach((player) => player.tick(delta))
    if (worlds.length) this.bed.colour(worlds)
    if (hush < 0.5) this.bed.tick(this.context.currentTime)
  }

  private weigh() {
    const { sections, scroll, height } = this
    this.weights = {}
    this.worlds.forEach((player) => player.clear())
    if (!sections.length) return 1
    const below = sections.findIndex(({ top }) => top > scroll)
    const next = below < 0 ? sections.length : Math.max(1, below)
    const start = sections[next]?.top ?? Infinity
    const amount = Math.min(1, Math.max(0, (scroll - start) / height + 1))
    this.weight(sections[next - 1], 1 - amount)
    if (amount) this.weight(sections[next], amount)
    const reach = scroll + height * 2
    sections.forEach(({ mark, top }, i) => {
      if (mark && i >= next - 1 && top < reach) void mark.player.prepare()
    })
    this.turn(amount > 0.5 ? next : next - 1)
    return Math.abs(1 - 2 * amount)
  }

  private weight({ name, mark }: Section, amount: number) {
    if (name) this.weights[name] = amount
    mark?.player.place(mark.place, amount)
  }

  private turn(index: number) {
    if (index === this.shown) return
    const home = this.sections[index].name && this.sections[this.shown]?.name
    if (home) this.hear('page', 'page', 0)
    this.shown = index
    void this.prepare(index)
  }

  private async prepare(index: number) {
    if (!this.sections[index].name) return
    const near = [index, index + 1, index - 1].flatMap(
      (i) => this.sections[i]?.name ?? [],
    )
    for (const cue of ['page', 'step'] as const)
      SAMPLES[cue].files.forEach((file) => void this.shelf.load(file))
    for (const name of near)
      await Promise.all([this.ambiences[name].load(), this.loadCues(name)])
  }

  private loadCues(name: ShotName) {
    return Promise.all(
      CUES_FOR[name]
        .flatMap((cue) => SAMPLES[cue].files)
        .map((file) => this.shelf.load(file)),
    )
  }

  private scatter() {
    const now = this.context.currentTime
    const still = document.querySelector('.story[data-mode="live"]') === null
    for (const name of NAMES) {
      const { scatter, still: signature } = PLACES[name]
      const audible = (this.weights[name] ?? 0) > 0.5
      for (const plan of still ? [scatter, signature] : [scatter]) {
        if (!plan) continue
        const due = this.due.get(plan)
        if (!audible) this.due.delete(plan)
        else if (due === undefined)
          this.due.set(plan, now + Math.min(3, plan.every[0]))
        else if (now + AHEAD > due) {
          const [low, high] = plan.every
          const cue = plan.cues[Math.floor(Math.random() * plan.cues.length)]
          this.hear(cue, name, Math.floor(due), Math.max(now, due))
          this.due.set(plan, due + low + Math.random() * (high - low))
        }
      }
    }
  }

  private readonly hear = (
    cue: Cue,
    place: CuePlace,
    note: number,
    at = this.context.currentTime,
  ) => {
    if (place === 'nowhere') return
    if (this.worlds.some((player) => player.answers(cue))) return
    const weight = place === 'page' ? 1 : (this.weights[place] ?? 0)
    if (weight < 0.12) return
    if (cue === 'stone') return this.bed.strum(note, 0.11)
    if (cue === 'arrive') return this.bed.strum(0, 0.34)
    void this.moments.play(SAMPLES[cue], weight, at)
  }
}

const CUES_FOR: Record<ShotName, readonly (keyof typeof SAMPLES)[]> = {
  cover: [],
  taxi: ['bell', 'horn'],
  doors: ['door', 'knock', 'creak'],
  tree: ['wings'],
  giant: ['breath', 'heavy'],
  river: ['temple'],
  sundial: ['tick'],
  rain: ['whine'],
  mill: ['fault'],
  road: [],
  home: ['letter'],
}
