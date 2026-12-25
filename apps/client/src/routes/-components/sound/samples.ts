import type { Cue } from './cues'

export type Sample = {
  files: readonly string[]
  rates: readonly number[]
  level: number
  gap: number
  echo: number
}

const NATURAL = [0.94, 1, 1.07]

export const SAMPLES: Record<Exclude<Cue, 'stone' | 'arrive'>, Sample> = {
  bell: {
    files: ['bell-1', 'bell-2'],
    rates: [1],
    level: 0.4,
    gap: 0.12,
    echo: 0.3,
  },
  breath: { files: ['breath'], rates: [1], level: 0.7, gap: 4, echo: 0.5 },
  creak: {
    files: ['creak-1', 'creak-2'],
    rates: [0.8, 0.9, 1],
    level: 0.35,
    gap: 0.8,
    echo: 0.4,
  },
  door: {
    files: ['door-1', 'door-2', 'door-3'],
    rates: NATURAL,
    level: 0.45,
    gap: 0.32,
    echo: 0.4,
  },
  fault: {
    files: ['fault'],
    rates: [0.78, 0.8],
    level: 0.36,
    gap: 0.5,
    echo: 0.3,
  },
  heavy: {
    files: ['page-heavy'],
    rates: [0.8, 0.9],
    level: 0.55,
    gap: 3,
    echo: 0.5,
  },
  horn: {
    files: ['horn-1', 'horn-2', 'horn-3'],
    rates: [1, 0.749, 1.26],
    level: 0.3,
    gap: 0.45,
    echo: 0.5,
  },
  knock: {
    files: ['knock'],
    rates: [0.85, 1, 1.12],
    level: 0.42,
    gap: 1.2,
    echo: 0.4,
  },
  letter: { files: ['letter'], rates: [1], level: 0.6, gap: 1.5, echo: 0.15 },
  page: {
    files: ['page-1', 'page-2', 'page-3'],
    rates: NATURAL,
    level: 0.5,
    gap: 0.5,
    echo: 0.12,
  },
  step: {
    files: ['step-1', 'step-2', 'step-3', 'step-4', 'step-5'],
    rates: NATURAL,
    level: 0.3,
    gap: 0.17,
    echo: 0.08,
  },
  temple: {
    files: ['temple-1', 'temple-2'],
    rates: [1, 0.749],
    level: 0.36,
    gap: 3,
    echo: 0.7,
  },
  tick: { files: ['tick'], rates: [1, 0.749], level: 0.4, gap: 0.3, echo: 0.6 },
  whine: {
    files: ['whine'],
    rates: [0.9, 1, 1.08],
    level: 0.32,
    gap: 2,
    echo: 0.2,
  },
  wings: {
    files: ['wings'],
    rates: [0.9, 1, 1.15],
    level: 0.5,
    gap: 1.6,
    echo: 0.25,
  },
}

export type Sound = { buffer: AudioBuffer; start: number }

export class SampleShelf {
  private readonly sounds = new Map<string, Promise<Sound | undefined>>()

  constructor(private readonly context: AudioContext) {}

  load(name: string) {
    const known = this.sounds.get(name)
    if (known) return known
    const sound = this.fetch(name).catch(() => {
      this.sounds.delete(name)
      return undefined
    })
    this.sounds.set(name, sound)
    return sound
  }

  private async fetch(name: string): Promise<Sound> {
    const path = name.startsWith('/') ? name : `/story/sound/${name}`
    const response = await fetch(`${path}.mp3`)
    if (!response.ok) throw new Error(`No sound file: ${name}`)
    const data = await response.arrayBuffer()
    const buffer = await this.context.decodeAudioData(data)
    const first = buffer.getChannelData(0).findIndex((v) => Math.abs(v) > 0.004)
    return { buffer, start: Math.max(0, first) / buffer.sampleRate }
  }
}
