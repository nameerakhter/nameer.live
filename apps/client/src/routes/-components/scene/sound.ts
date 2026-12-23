let context: AudioContext | undefined
let output: GainNode
let noiseBuffer: AudioBuffer
let muted = false
export function wakeSound() {
  if (context) {
    if (context.state === 'suspended') void context.resume()
    return
  }
  context = new AudioContext()
  output = context.createGain()
  output.gain.value = muted ? 0 : 0.9
  const limiter = context.createDynamicsCompressor()
  limiter.threshold.value = -12
  limiter.ratio.value = 8

  const room = context.createConvolver()
  const length = context.sampleRate * 0.5
  const impulse = context.createBuffer(2, length, context.sampleRate)
  for (let channel = 0; channel < 2; channel++) {
    const data = impulse.getChannelData(channel)
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 5)
  }
  room.buffer = impulse
  const send = context.createGain()
  send.gain.value = 0.16
  output.connect(limiter)
  output.connect(send).connect(room).connect(limiter)
  limiter.connect(context.destination)

  noiseBuffer = context.createBuffer(1, context.sampleRate, context.sampleRate)
  const noise = noiseBuffer.getChannelData(0)
  for (let i = 0; i < noise.length; i++) noise[i] = Math.random() * 2 - 1
}

export function setMuted(value: boolean) {
  muted = value
  if (context) output.gain.setTargetAtTime(muted ? 0 : 0.9, context.currentTime, 0.02)
}

function tone(from: number, to: number, seconds: number, volume: number, delay = 0, type: OscillatorType = 'sine') {
  if (!context) return
  const start = context.currentTime + delay
  const oscillator = context.createOscillator()
  oscillator.type = type
  oscillator.frequency.setValueAtTime(from, start)
  oscillator.frequency.exponentialRampToValueAtTime(to, start + seconds * 0.6)
  const gain = context.createGain()
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.003)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds)
  oscillator.connect(gain).connect(output)
  oscillator.start(start)
  oscillator.stop(start + seconds + 0.02)
}

function burst(frequency: number, q: number, seconds: number, volume: number, delay = 0, sweepTo = frequency) {
  if (!context) return
  const start = context.currentTime + delay
  const source = context.createBufferSource()
  source.buffer = noiseBuffer
  const filter = context.createBiquadFilter()
  filter.type = 'bandpass'
  filter.Q.value = q
  filter.frequency.setValueAtTime(frequency, start)
  filter.frequency.exponentialRampToValueAtTime(sweepTo, start + seconds)
  const gain = context.createGain()
  gain.gain.setValueAtTime(volume, start)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds)
  source.connect(filter).connect(gain).connect(output)
  source.start(start, Math.random() * 0.4)
  source.stop(start + seconds + 0.02)
}

export function playThump(size: number, pitch: number) {
  tone(150 * pitch, 46, 0.2 + size * 0.05, 0.9)
  tone(410 * pitch, 260 * pitch, 0.06, 0.28, 0, 'triangle')
  burst(1700 * pitch, 0.8, 0.045, 0.6)
  burst(520, 0.7, 0.1, 0.35, 0.004)
}

export function playPeel() {
  burst(900, 1.6, 0.09, 0.16, 0, 3200)
}

export function playRattle(count: number) {
  for (let i = 0; i < count; i++) {
    const pitch = 900 + Math.random() * 900
    tone(pitch, pitch * 0.8, 0.05, 0.05, 0.07 + Math.random() * 0.13, 'triangle')
  }
}

export function playPaper() {
  burst(2600, 0.5, 0.34, 0.2, 0, 700)
  burst(4200, 0.8, 0.16, 0.08, 0.1)
}

export function playPick() {
  tone(720, 560, 0.07, 0.16, 0, 'triangle')
  burst(2400, 1.2, 0.03, 0.2)
}

export function playDrum(volume: number) {
  tone(90 + Math.random() * 70, 42, 0.16, volume)
  burst(1100 + Math.random() * 900, 0.9, 0.035, volume * 0.5, Math.random() * 0.03)
}
