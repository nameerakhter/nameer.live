export type Mixer = ReturnType<typeof createMixer>

export function createMixer(context: AudioContext) {
  const limiter = new DynamicsCompressorNode(context, {
    threshold: -12,
    knee: 8,
    ratio: 14,
    attack: 0.004,
    release: 0.22,
  })
  const master = new GainNode(context, { gain: 0 })
  const scene = new GainNode(context)
  scene.connect(master)
  const bus = (level = 1, target = master) => {
    const gain = new GainNode(context, { gain: level })
    gain.connect(target)
    return gain
  }
  const echo = new ConvolverNode(context, { buffer: hillEcho(context) })
  const warm = new BiquadFilterNode(context, { frequency: 2400 })
  echo.connect(warm).connect(master)
  master.connect(limiter).connect(context.destination)
  return {
    master,
    scene,
    echo,
    bed: bus(0, scene),
    places: bus(1, scene),
    moments: bus(),
    paper: bus(),
  }
}

function hillEcho(context: AudioContext) {
  const { sampleRate } = context
  const length = Math.floor(sampleRate * 2.4)
  const buffer = new AudioBuffer({ length, sampleRate, numberOfChannels: 2 })
  for (let channel = 0; channel < 2; channel++) {
    const data = buffer.getChannelData(channel)
    for (let i = 0; i < length; i++) {
      const t = i / sampleRate
      const bloom = Math.min(1, t / 0.02)
      data[i] = (Math.random() * 2 - 1) * bloom * Math.exp(-t * 2.9)
    }
  }
  return buffer
}

export function glide(param: AudioParam, value: number, seconds: number) {
  const now = param.value
  if (Math.abs(now - value) < 0.0005) return
  param.setTargetAtTime(value, 0, seconds)
}
