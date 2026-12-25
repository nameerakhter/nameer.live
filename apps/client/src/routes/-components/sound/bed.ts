import { type Mixer, glide } from './mixer'
import type { SampleShelf } from './samples'
import type { BedColour, WorldSound } from './world'

const ROOT = 146.83
const DRONE = [
  { note: -5, level: 0.1, period: 41 },
  { note: 0, level: 0.15, period: 29 },
  { note: 7, level: 0.12, period: 23 },
  { note: 12, level: 0.075, period: 37 },
  { note: 16, level: 0.035, period: 53 },
  { note: 19, level: 0.03, period: 31 },
  { note: 14, level: 0.022, period: 67 },
]
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26]
const RESTS = [0, 3, 5, 8]
const AIR_SECONDS = 16

export class Bed {
  private readonly string: AudioBuffer
  private readonly tuning: number
  private readonly voices: GainNode[] = []
  private readonly breeze: GainNode
  private strings = 1
  private next: number
  private degree = 5

  constructor(
    private readonly context: AudioContext,
    private readonly mixer: Mixer,
    shelf: SampleShelf,
  ) {
    const { buffer, frequency } = pluckedString(context)
    this.string = buffer
    this.tuning = ROOT / frequency
    this.next = context.currentTime + 3
    this.breeze = new GainNode(context)
    this.breeze.connect(mixer.bed)
    this.drone()
    void this.air(shelf)
  }

  tick(now: number) {
    if (now < this.next) return
    let at = Math.max(this.next, now)
    const notes = 1 + Math.floor(Math.random() * 4)
    for (let i = 0; i < notes; i++) {
      const last = i === notes - 1
      this.degree = last ? nearest(this.degree) : wander(this.degree)
      this.pluck(this.degree, at, 0.5 + Math.random() * 0.4)
      at += 0.42 + Math.random() * 0.6
    }
    if (Math.random() < 0.35) this.pluck(0, at, 0.5)
    this.next = at + 4 + Math.random() * 7
  }

  colour(worlds: readonly { presence: number; sound?: WorldSound }[]) {
    const mix = (pick: (colour: BedColour) => number | undefined) =>
      worlds.reduce(
        (sum, { presence, sound }) =>
          sum + presence * ((pick(sound?.bed ?? {}) ?? 1) - 1),
        1,
      )
    this.strings = mix(({ strings }) => strings)
    glide(
      this.breeze.gain,
      mix(({ air }) => air),
      1.2,
    )
    this.voices.forEach(({ gain }, i) =>
      glide(
        gain,
        mix(({ voices }) => voices?.[i]),
        1.2,
      ),
    )
  }

  play(degree: number, force: number) {
    const now = this.context.currentTime
    this.pluck(degree, now, force)
    this.next = Math.max(this.next, now + 3)
  }

  strum(from: number, gap: number) {
    const start = this.context.currentTime + 0.02
    for (let i = 0; i < 4; i++)
      this.pluck((from % 4) + i * 2, start + i * gap, 1.5 - i * 0.12)
    this.next = Math.max(this.next, start + 5)
  }

  private pluck(degree: number, at: number, force: number) {
    const { context, mixer } = this
    const note = SCALE[Math.min(degree, SCALE.length - 1)]
    const source = new AudioBufferSourceNode(context, {
      buffer: this.string,
      playbackRate: this.tuning * 2 ** (note / 12),
    })
    const tone = new BiquadFilterNode(context, {
      frequency: 900 + force * 1500,
    })
    const gain = new GainNode(context, { gain: force * 0.13 * this.strings })
    const pan = new StereoPannerNode(context, { pan: Math.random() - 0.5 })
    const send = new GainNode(context, { gain: 0.35 })
    source.connect(tone).connect(gain).connect(pan).connect(mixer.bed)
    pan.connect(send).connect(mixer.echo)
    source.start(at)
  }

  private drone() {
    const { context, mixer } = this
    const reed = new PeriodicWave(context, {
      real: [0, 0, 0, 0, 0, 0, 0],
      imag: [0, 1, 0.4, 0.24, 0.1, 0.06, 0.03],
    })
    const soft = new BiquadFilterNode(context, { frequency: 1100, Q: 0.3 })
    soft.connect(mixer.bed)
    DRONE.forEach(({ note, level, period }, i) => {
      const side = i % 2 ? 1 : -1
      const swell = new GainNode(context, { gain: level * 0.62 })
      const pan = new StereoPannerNode(context, { pan: side * 0.35 })
      const tide = new OscillatorNode(context, { frequency: 1 / period })
      const depth = new GainNode(context, { gain: side * level * 0.3 })
      tide.connect(depth).connect(swell.gain)
      tide.start()
      for (const detune of [-3.5, 3.5]) {
        const reedVoice = new OscillatorNode(context, {
          periodicWave: reed,
          frequency: ROOT * 2 ** (note / 12),
          detune,
        })
        reedVoice.connect(swell)
        reedVoice.start()
      }
      const voice = new GainNode(context)
      this.voices.push(voice)
      swell.connect(voice).connect(pan).connect(soft)
    })
  }

  private async air(shelf: SampleShelf) {
    const sound = await shelf.load('wind')
    if (!sound) return
    const { context } = this
    const source = new AudioBufferSourceNode(context, {
      buffer: sound.buffer,
      loop: true,
      loopStart: 0.1,
      loopEnd: 0.1 + AIR_SECONDS,
      playbackRate: 0.83,
    })
    const dull = new BiquadFilterNode(context, { frequency: 650 })
    const gain = new GainNode(context, { gain: 0.14 })
    source.connect(dull).connect(gain).connect(this.breeze)
    source.start()
  }
}

function wander(degree: number) {
  const step = [-2, -1, -1, 1, 1, 2][Math.floor(Math.random() * 6)]
  const next = degree + step
  return next < 3 || next > 10 ? degree - step : next
}

function nearest(degree: number) {
  return RESTS.reduce((best, rest) =>
    Math.abs(rest - degree) < Math.abs(best - degree) ? rest : best,
  )
}

function pluckedString(context: AudioContext) {
  const { sampleRate } = context
  const period = Math.round(sampleRate / ROOT)
  const length = Math.floor(sampleRate * 5)
  const buffer = new AudioBuffer({ length, sampleRate })
  const data = buffer.getChannelData(0)
  let smooth = 0
  for (let i = 0; i < period; i++) {
    smooth += (Math.random() * 2 - 1 - smooth) * 0.35
    data[i] = smooth * Math.sin((Math.PI * i) / period)
  }
  for (let i = period + 1; i < length; i++)
    data[i] = (data[i - period] + data[i - period - 1]) * 0.4985
  let peak = 0
  for (const value of data) peak = Math.max(peak, Math.abs(value))
  for (let i = 0; i < length; i++)
    data[i] *= Math.min(1, (length - i) / (sampleRate * 0.5)) / peak
  return { buffer, frequency: sampleRate / (period + 0.5) }
}
