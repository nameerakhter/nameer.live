import type { Mixer } from './mixer'
import { glide } from './mixer'
import type { SampleShelf } from './samples'

const SECONDS = 5.2

export class Paper {
  private readonly level: GainNode
  private readonly tone: BiquadFilterNode
  private source: AudioBufferSourceNode | undefined
  private pace = 0
  private tired = 0

  constructor(
    private readonly context: AudioContext,
    mixer: Mixer,
    shelf: SampleShelf,
  ) {
    this.level = new GainNode(context, { gain: 0 })
    this.tone = new BiquadFilterNode(context, { type: 'bandpass', Q: 0.4 })
    this.tone.connect(this.level).connect(mixer.paper)
    void this.load(shelf)
  }

  tick(screens: number, delta: number, amount: number) {
    const raw = Math.min(4, Math.abs(screens) / delta)
    const rise = raw > this.pace ? 0.05 : 0.13
    this.pace += (raw - this.pace) * (1 - Math.exp(-delta / rise))
    const moving = this.pace > 0.03
    this.tired += ((moving ? 1 : 0) - this.tired) * (1 - Math.exp(-delta / 6))
    const loud = Math.min(1, this.pace / 2.4) ** 0.7 * (1 - this.tired * 0.5)
    glide(this.level.gain, moving ? loud * 1.05 * amount : 0, 0.04)
    if (!moving || !this.source || !screens) return
    glide(this.source.playbackRate, 0.82 + this.pace * 0.11, 0.08)
    glide(this.tone.frequency, screens > 0 ? 2100 : 3000, 0.08)
  }

  private async load(shelf: SampleShelf) {
    const sound = await shelf.load('paper')
    if (!sound) return
    this.source = new AudioBufferSourceNode(this.context, {
      buffer: sound.buffer,
      loop: true,
      loopStart: 0.1,
      loopEnd: 0.1 + SECONDS,
    })
    this.source.connect(this.tone)
    this.source.start()
  }
}
