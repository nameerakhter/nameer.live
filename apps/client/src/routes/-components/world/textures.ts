import * as THREE from 'three'

import { PROBE } from './layout'

export type Assets = Awaited<ReturnType<typeof loadAssets>>

export async function loadAssets(onProgress: (loaded: number) => void) {
  const jobs = [
    loadStone('/world/stone-color.webp', THREE.SRGBColorSpace),
    loadStone('/world/stone-normal.webp', THREE.NoColorSpace),
  ]
  const light = loadLight()
  const font = document.fonts.load('100px "Rozha One"')
  const all = [...jobs, light, font]
  let done = 0
  for (const job of all)
    void job.then(
      () => onProgress(++done / all.length),
      () => undefined,
    )
  const [color, normal] = await Promise.all(jobs)
  await font
  return { color, normal, probes: await light }
}

async function loadStone(url: string, colorSpace: THREE.ColorSpace) {
  const texture = await new THREE.TextureLoader().loadAsync(url)
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  texture.anisotropy = 8
  texture.colorSpace = colorSpace
  return texture
}

async function loadLight() {
  const response = await fetch('/world/light.gz')
  if (!response.ok || !response.body)
    throw new Error('Light volume did not load')
  const packed = new Uint8Array(await response.arrayBuffer())
  const zipped = packed[0] === 0x1f && packed[1] === 0x8b
  const bytes = zipped
    ? new Uint8Array(
        await new Response(
          new Blob([packed])
            .stream()
            .pipeThrough(new DecompressionStream('gzip')),
        ).arrayBuffer(),
      )
    : packed
  const { nx, ny, nz } = PROBE
  const size = nx * ny * nz * 4
  return [0, 1, 2, 3].map((i) => {
    const texture = new THREE.Data3DTexture(
      decodeProbes(bytes.subarray(i * size, (i + 1) * size)),
      nx,
      ny,
      nz,
    )
    texture.format = THREE.RGBAFormat
    texture.type = THREE.HalfFloatType
    texture.minFilter = texture.magFilter = THREE.LinearFilter
    texture.needsUpdate = true
    return texture
  })
}

function decodeProbes(bytes: Uint8Array) {
  const out = new Uint16Array(bytes.length)
  for (let i = 0; i < bytes.length; i += 4) {
    const mean = (bytes[i + 3] / 255) ** 2
    for (let c = 0; c < 3; c++)
      out[i + c] = THREE.DataUtils.toHalfFloat(
        ((bytes[i + c] - 128) / 127) * mean,
      )
    out[i + 3] = THREE.DataUtils.toHalfFloat(mean)
  }
  return out
}

export function createNoise() {
  const n = 64
  const data = new Uint8Array(n * n * n * 4)
  const grid = (period: number) => {
    const g = Float32Array.from({ length: period ** 3 }, () => Math.random())
    return (x: number, y: number, z: number) => {
      const p = [x, y, z].map((v) => (v / n) * period)
      const i = p.map(Math.floor)
      const f = p.map((v, k) => v - i[k]).map((v) => v * v * (3 - 2 * v))
      let s = 0
      for (let c = 0; c < 8; c++) {
        const o = [c & 1, (c >> 1) & 1, c >> 2]
        const w = o.reduce((a, b, k) => a * (b ? f[k] : 1 - f[k]), 1)
        s +=
          w *
          g[
            ((i[0] + o[0]) % period) +
              period *
                (((i[1] + o[1]) % period) + period * ((i[2] + o[2]) % period))
          ]
      }
      return s
    }
  }
  for (let c = 0; c < 3; c++) {
    const octaves = [4, 8, 16, 32].map(grid)
    for (let i = 0; i < n ** 3; i++) {
      const x = i % n
      const y = Math.floor(i / n) % n
      const z = Math.floor(i / (n * n))
      const v = octaves.reduce(
        (s, o, k) => s + o(x, y, z) * 0.533 * 0.5 ** k,
        0,
      )
      data[i * 4 + c] = Math.min(
        255,
        Math.max(0, ((v - 0.5) * 1.5 + 0.5) * 255),
      )
    }
  }
  const t = new THREE.Data3DTexture(data, n, n, n)
  t.format = THREE.RGBAFormat
  t.minFilter = t.magFilter = THREE.LinearFilter
  t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping
  t.needsUpdate = true
  return t
}
