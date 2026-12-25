import type { Mixer } from './mixer'
import type { Sample, SampleShelf } from './samples'
import type { Touch } from './world'

export class Moments {
  private readonly played = new Map<Sample, { at: number; turn: number }>()

  constructor(
    private readonly context: AudioContext,
    private readonly mixer: Mixer,
    private readonly shelf: SampleShelf,
  ) {}

  async play(sample: Sample, weight: number, at: number, touch: Touch = {}) {
    const { files, rates, level, gap, echo } = sample
    const before = this.played.get(sample) ?? { at: -Infinity, turn: 0 }
    if (at - before.at < gap) return
    this.played.set(sample, { at, turn: before.turn + 1 })
    const sound = await this.shelf.load(files[before.turn % files.length])
    const { context, mixer } = this
    if (!sound || context.currentTime - at > 0.25) return
    const rate = rates[Math.floor(Math.random() * rates.length)]
    const source = new AudioBufferSourceNode(context, {
      buffer: sound.buffer,
      playbackRate: rate * (touch.rate ?? 1),
    })
    const strength = weight * (touch.level ?? 1)
    const gain = new GainNode(context, {
      gain: level * strength * (0.8 + Math.random() * 0.2),
    })
    const pan = new StereoPannerNode(context, {
      pan: touch.pan ?? Math.random() * 0.9 - 0.45,
    })
    const send = new GainNode(context, { gain: echo * 0.4 })
    source.connect(gain).connect(pan).connect(mixer.moments)
    pan.connect(send).connect(mixer.echo)
    source.start(Math.max(at, context.currentTime), sound.start)
  }
}
