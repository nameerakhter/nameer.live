import { type Mixer, glide } from './mixer'
import type { SampleShelf } from './samples'
import type { Motion } from './world'

const REST = 1.5

export class MotionLoop {
  private readonly gain: GainNode
  private source: AudioBufferSourceNode | undefined
  private loading = false
  private quiet = REST

  constructor(
    private readonly context: AudioContext,
    mixer: Mixer,
    private readonly shelf: SampleShelf,
    private readonly motion: Motion,
  ) {
    this.gain = new GainNode(context, { gain: 0 })
    this.gain.connect(mixer.moments)
  }

  tick(amount: number, rate: number, delta: number) {
    this.quiet = amount > 0 ? 0 : this.quiet + delta
    if (this.quiet > REST) return this.stop()
    if (amount > 0 && !this.source && !this.loading) void this.start(rate)
    glide(this.gain.gain, amount * this.motion.level, 0.05)
    if (this.source && amount > 0) glide(this.source.playbackRate, rate, 0.05)
  }

  stop() {
    this.source?.stop()
    this.source = undefined
  }

  private async start(playbackRate: number) {
    this.loading = true
    const sound = await this.shelf.load(this.motion.file)
    this.loading = false
    if (!sound || this.quiet > REST) return
    this.source = new AudioBufferSourceNode(this.context, {
      buffer: sound.buffer,
      playbackRate,
      loop: true,
      loopStart: 0.1,
      loopEnd: 0.1 + this.motion.seconds,
    })
    this.source.connect(this.gain)
    this.source.start(0, 0.1)
  }
}
