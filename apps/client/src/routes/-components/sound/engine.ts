import type { ShotName } from '../story/player'

import { Ambience } from './ambience'
import { Bed } from './bed'
import { type Cue, type CuePlace, onCue } from './cues'
import { type Mixer, createMixer, glide } from './mixer'
import { Paper } from './paper'
import { PLACES, type Scatter } from './places'
import { SAMPLES, SampleShelf } from './samples'

const NAMES = Object.keys(PLACES) as ShotName[]
const VOLUME = 0.7
const BED_LEVEL = 0.22
const BED_DIP = 0.36
const HUSH = 0.15
const AHEAD = 0.12

type Section = { name: ShotName; top: number }

export class SoundEngine {
  private readonly mixer: Mixer
  private readonly shelf: SampleShelf
  private readonly bed: Bed
  private readonly paper: Paper
  private readonly ambiences: Record<ShotName, Ambience>
  private readonly resizer = new ResizeObserver(() => this.measure())
  private readonly played = new Map<Cue, { at: number; turn: number }>()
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

  constructor(
    private readonly context: AudioContext,
    private readonly elements: readonly HTMLElement[],
  ) {
    this.mixer = createMixer(context)
    this.shelf = new SampleShelf(context)
    this.bed = new Bed(context, this.mixer, this.shelf)
    this.paper = new Paper(context, this.mixer, this.shelf)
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
    void this.context.close()
  }

  private readonly listen = () => {
    const awake = this.on && !document.hidden
    window.clearTimeout(this.sleep)
    window.cancelAnimationFrame(this.request)
    onCue(awake ? this.hear : undefined)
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
    this.sections = this.elements.map((element) => ({
      name: element.dataset.shot as ShotName,
      top: element.getBoundingClientRect().top + window.scrollY,
    }))
  }

  private readonly tick = (time: number) => {
    this.request = window.requestAnimationFrame(this.tick)
    const delta = Math.min(0.1, Math.max(0.004, (time - this.last) / 1000))
    this.last = time
    const { scrollY } = window
    this.paper.tick((scrollY - this.scroll) / this.height, delta)
    this.scroll = scrollY
    const calm = this.weigh()
    glide(this.mixer.bed.gain, BED_LEVEL * (1 - BED_DIP * calm), 0.5)
    for (const name of NAMES) this.ambiences[name].tick(this.weights[name] ?? 0)
    const hushed = document.querySelector('[data-hush]') !== null
    glide(this.mixer.scene.gain, hushed ? HUSH : 1, 0.4)
    if (!hushed) this.scatter()
    this.bed.tick(this.context.currentTime)
  }

  private weigh() {
    const { sections, scroll, height } = this
    const below = sections.findIndex(({ top }) => top > scroll)
    const next = below < 0 ? sections.length : Math.max(1, below)
    const start = sections[next]?.top ?? Infinity
    const amount = Math.min(1, Math.max(0, (scroll - start) / height + 1))
    this.weights = { [sections[next - 1].name]: 1 - amount }
    if (amount) this.weights[sections[next].name] = amount
    this.turn(amount > 0.5 ? next : next - 1)
    return Math.abs(1 - 2 * amount)
  }

  private turn(index: number) {
    if (index === this.shown) return
    if (this.shown >= 0) this.hear('page', 'page', 0)
    this.shown = index
    void this.prepare(index)
  }

  private async prepare(index: number) {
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
    const weight = place === 'page' ? 1 : (this.weights[place] ?? 0)
    if (weight < 0.12) return
    if (cue === 'stone') return this.bed.strum(note, 0.11)
    if (cue === 'arrive') return this.bed.strum(0, 0.34)
    void this.play(cue, weight, at)
  }

  private async play(cue: keyof typeof SAMPLES, weight: number, at: number) {
    const { files, rates, level, gap, echo } = SAMPLES[cue]
    const before = this.played.get(cue) ?? { at: -Infinity, turn: 0 }
    if (at - before.at < gap) return
    this.played.set(cue, { at, turn: before.turn + 1 })
    const sound = await this.shelf.load(files[before.turn % files.length])
    const { context, mixer } = this
    if (!sound || context.currentTime - at > 0.25) return
    const playbackRate = rates[Math.floor(Math.random() * rates.length)]
    const source = new AudioBufferSourceNode(context, {
      buffer: sound.buffer,
      playbackRate,
    })
    const gain = new GainNode(context, {
      gain: level * weight * (0.8 + Math.random() * 0.2),
    })
    const pan = new StereoPannerNode(context, {
      pan: Math.random() * 0.9 - 0.45,
    })
    const send = new GainNode(context, { gain: echo * 0.4 })
    source.connect(gain).connect(pan).connect(mixer.moments)
    pan.connect(send).connect(mixer.echo)
    source.start(Math.max(at, context.currentTime), sound.start)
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
