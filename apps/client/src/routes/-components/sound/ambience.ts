import type { Mixer } from './mixer'
import { glide } from './mixer'
import type { Place } from './places'
import type { SampleShelf } from './samples'

export class Ambience {
  private readonly gain: GainNode
  private sources: AudioBufferSourceNode[] = []
  private open = false

  constructor(
    private readonly context: AudioContext,
    mixer: Mixer,
    private readonly shelf: SampleShelf,
    private readonly place: Pick<Place, 'loops'>,
  ) {
    this.gain = new GainNode(context, { gain: 0 })
    this.gain.connect(mixer.places)
  }

  load() {
    return Promise.all(
      this.place.loops.map(({ name }) => this.shelf.load(name)),
    )
  }

  tick(weight: number) {
    if (weight > 0 && !this.open) void this.start()
    if (weight === 0 && this.open) this.stop()
    glide(this.gain.gain, weight, 0.12)
  }

  private async start() {
    this.open = true
    const sounds = await this.load()
    if (!this.open || this.sources.length) return
    const { context, place } = this
    this.sources = place.loops.flatMap(({ seconds, level, rates }, i) => {
      const buffer = sounds[i]?.buffer
      if (!buffer) return []
      return rates.map((playbackRate, side) => {
        const source = new AudioBufferSourceNode(context, {
          buffer,
          playbackRate,
          loop: true,
          loopStart: 0.1,
          loopEnd: 0.1 + seconds,
        })
        const gain = new GainNode(context, { gain: 0 })
        const pan = new StereoPannerNode(context, { pan: side ? 0.65 : -0.65 })
        gain.gain.setTargetAtTime(level, context.currentTime, 0.3)
        source.connect(gain).connect(pan).connect(this.gain)
        source.start(0, 0.1 + side * seconds * 0.47)
        return source
      })
    })
  }

  private stop() {
    this.open = false
    const end = this.context.currentTime + 1
    this.sources.forEach((source) => source.stop(end))
    this.sources = []
  }
}
