import {
  BASE,
  isSolid,
  PROBE,
  RIM,
  SUN_LATE,
  SUN_MORNING,
  TOP,
} from '../src/routes/-components/world/layout'

const RAYS = 320
const BOUNCES = 3
const ALBEDO = 0.46
const LIGHTS = 4
const { nx, ny, nz, half, y0, y1 } = PROBE
const COUNT = nx * ny * nz
const WORKERS = 6

const dirs = Array.from({ length: RAYS }, (_, i) => {
  const y = 1 - (2 * (i + 0.5)) / RAYS
  const r = Math.sqrt(1 - y * y)
  const a = i * Math.PI * (3 - Math.sqrt(5))
  return [Math.cos(a) * r, y, Math.sin(a) * r] as const
})

declare const self: Worker

if (Bun.isMainThread) await bakeAll()
else
  self.onmessage = (e: MessageEvent) =>
    self.postMessage(bakeRange(e.data.from, e.data.to, e.data.prev))

async function bakeAll() {
  const start = performance.now()
  const workers = Array.from(
    { length: WORKERS },
    () => new Worker(import.meta.url),
  )
  let volume = new Float32Array(COUNT * 4 * LIGHTS)
  for (let b = 0; b < BOUNCES; b++) {
    const chunks = 48
    const next = new Float32Array(volume.length)
    let job = 0
    await Promise.all(
      workers.map(async (w) => {
        while (job < chunks) {
          const i = job++
          const from = Math.floor((COUNT * i) / chunks)
          const to = Math.floor((COUNT * (i + 1)) / chunks)
          const part = await new Promise<Float32Array>((done) => {
            w.onmessage = (e) => done(e.data)
            w.postMessage({ from, to, prev: volume })
          })
          next.set(part, from * 4 * LIGHTS)
        }
      }),
    )
    volume = dilate(next)
  }
  workers.forEach((w) => w.terminate())

  const out = new Uint8Array(volume.length)
  for (let l = 0; l < LIGHTS; l++)
    for (let i = 0; i < COUNT; i++) {
      const from = (i * LIGHTS + l) * 4
      const mean = volume[from + 3]
      const to = (l * COUNT + i) * 4
      for (let c = 0; c < 3; c++)
        out[to + c] = Math.round(
          (mean > 0 ? volume[from + c] / mean : 0) * 127 + 128,
        )
      out[to + 3] = Math.round(Math.sqrt(Math.min(1, mean)) * 255)
    }
  const path = new URL('../public/world/light.gz', import.meta.url).pathname
  const packed = Bun.gzipSync(out, { level: 9 })
  await Bun.write(path, packed)
  process.stdout.write(
    `light.gz ${packed.byteLength} bytes in ${Math.round(performance.now() - start)} ms\n`,
  )
}

function probePosition(i: number) {
  const x = i % nx
  const y = Math.floor(i / nx) % ny
  const z = Math.floor(i / (nx * ny))
  return [
    ((x + 0.5) / nx) * 2 * half - half,
    ((y + 0.5) / ny) * (y1 - y0) + y0,
    ((z + 0.5) / nz) * 2 * half - half,
  ] as const
}

function bakeRange(from: number, to: number, prev: Float32Array) {
  const out = new Float32Array((to - from) * 4 * LIGHTS)
  const sample = new Float32Array(4 * LIGHTS)
  for (let i = from; i < to; i++) {
    const [px, py, pz] = probePosition(i)
    const o = (i - from) * 4 * LIGHTS
    if (isSolid(px, py, pz)) {
      out[o] = NaN
      continue
    }
    for (const [dx, dy, dz] of dirs) {
      const hit = trace(px, py, pz, dx, dy, dz)
      const rad = [0, 0, 0, 0]
      if (!hit) rad[0] = dy > -0.05 ? 1 : 0.2
      else {
        const [hx, hy, hz, nxr, nyr, nzr] = hit
        const qx = hx + nxr * 0.7
        const qy = hy + nyr * 0.7
        const qz = hz + nzr * 0.7
        readProbe(prev, qx, qy, qz, sample)
        for (let l = 0; l < LIGHTS; l++) {
          const s = l * 4
          rad[l] =
            ALBEDO *
            Math.max(
              0,
              sample[s + 3] +
                2 *
                  (sample[s] * nxr + sample[s + 1] * nyr + sample[s + 2] * nzr),
            )
        }
        ;[SUN_MORNING, SUN_LATE].forEach((sun, k) => {
          const c = nxr * sun[0] + nyr * sun[1] + nzr * sun[2]
          if (
            c > 0 &&
            !trace(
              hx + nxr * 0.3,
              hy + nyr * 0.3 + 0.05,
              hz + nzr * 0.3,
              sun[0],
              sun[1],
              sun[2],
            )
          )
            rad[1 + k] += ALBEDO * c
        })
        const d = Math.max(Math.abs(hx), Math.abs(hz))
        if (hy < TOP + 0.2 && d < RIM + 0.6) rad[3] += d < BASE - 1 ? 0.35 : 1
      }
      for (let l = 0; l < LIGHTS; l++) {
        const w = rad[l] / RAYS
        out[o + l * 4] += w * dx
        out[o + l * 4 + 1] += w * dy
        out[o + l * 4 + 2] += w * dz
        out[o + l * 4 + 3] += w
      }
    }
  }
  return out
}

function trace(
  x: number,
  y: number,
  z: number,
  dx: number,
  dy: number,
  dz: number,
) {
  let step: number
  for (let t = 0.1; t < 110; t += step) {
    step = Math.min(0.24, 0.1 + t * 0.03)
    const px = x + dx * t
    const py = y + dy * t
    const pz = z + dz * t
    if (py > TOP + 6 && dy >= 0) return null
    if (Math.abs(px) > half + 2 || Math.abs(pz) > half + 2) return null
    if (!isSolid(px, py, pz)) continue
    const qx = px - dx * step
    if (dy < 0 && !isSolid(px, py - dy * step, pz))
      return [px, py, pz, 0, 1, 0] as const
    if (dy > 0 && !isSolid(px, py - dy * step, pz))
      return [px, py, pz, 0, -1, 0] as const
    if (Math.abs(dx) > Math.abs(dz) && !isSolid(qx, py, pz))
      return [px, py, pz, -Math.sign(dx), 0, 0] as const
    return [px, py, pz, 0, 0, -Math.sign(dz)] as const
  }
  return null
}

function readProbe(
  v: Float32Array,
  x: number,
  y: number,
  z: number,
  out: Float32Array,
) {
  const ix = clamp(Math.round(((x + half) / (2 * half)) * nx - 0.5), nx)
  const iy = clamp(Math.round(((y - y0) / (y1 - y0)) * ny - 0.5), ny)
  const iz = clamp(Math.round(((z + half) / (2 * half)) * nz - 0.5), nz)
  const o = (ix + nx * (iy + ny * iz)) * 4 * LIGHTS
  for (let c = 0; c < out.length; c++) out[c] = v[o + c]
}

function dilate(v: Float32Array) {
  const size = 4 * LIGHTS
  let src = v
  for (let pass = 0; pass < 6; pass++) {
    const dst = src.slice()
    for (let i = 0; i < COUNT; i++) {
      if (!Number.isNaN(src[i * size])) continue
      const x = i % nx
      const y = Math.floor(i / nx) % ny
      const z = Math.floor(i / (nx * ny))
      const sum = new Float32Array(size)
      let n = 0
      for (let dz = -1; dz <= 1; dz++)
        for (let dy = -1; dy <= 1; dy++)
          for (let dx = -1; dx <= 1; dx++) {
            const ax = x + dx
            const ay = y + dy
            const az = z + dz
            if (ax < 0 || ay < 0 || az < 0 || ax >= nx || ay >= ny || az >= nz)
              continue
            const o = (ax + nx * (ay + ny * az)) * size
            if (Number.isNaN(src[o])) continue
            for (let c = 0; c < size; c++) sum[c] += src[o + c]
            n++
          }
      if (n) for (let c = 0; c < size; c++) dst[i * size + c] = sum[c] / n
    }
    src = dst
  }
  return src.map((x) => (Number.isNaN(x) ? 0 : x))
}

const clamp = (i: number, n: number) => Math.min(n - 1, Math.max(0, i))
