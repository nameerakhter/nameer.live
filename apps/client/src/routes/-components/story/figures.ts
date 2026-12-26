import * as THREE from 'three'

import { cue } from '../sound/cues'

import type { Drawing } from './figure-worker'
import { inkMaterial } from './ink-material'
import { type Vec, lerp } from './math'
import type { Moment } from './types'

export type Drawings = Map<
  string,
  { geometry: THREE.BufferGeometry; neck: Vec }
>

/** Finished figures stay for the whole visit, so a return draws none again. */
const drawings: Drawings = new Map()
const listeners = new Set<() => void>()
let worker: Worker | undefined
let ready: Promise<void> | undefined

export function loadDrawings(onDrawing: () => void) {
  listeners.add(onDrawing)
  if (drawings.size)
    queueMicrotask(() => listeners.has(onDrawing) && onDrawing())
  ready ??= drawAll()
  return {
    drawings,
    ready,
    /** Draws these figures before the others. */
    want: (names: readonly string[]) => worker?.postMessage(names),
    /** Frees the graphics memory. The worker goes on for the next visit. */
    stop: () => {
      listeners.delete(onDrawing)
      drawings.forEach(({ geometry }) => geometry.dispose())
    },
  }
}

function drawAll() {
  const drawer = new Worker(new URL('./figure-worker.ts', import.meta.url), {
    type: 'module',
  })
  worker = drawer
  const end = () => {
    drawer.terminate()
    worker = undefined
  }
  return new Promise<void>((resolve, reject) => {
    drawer.onerror = (error) => {
      end()
      ready = undefined
      reject(error)
    }
    drawer.onmessage = ({ data }: MessageEvent<Drawing | 'done'>) => {
      if (data === 'done') {
        end()
        resolve()
        return
      }
      const geometry = new THREE.BufferGeometry()
      geometry.setAttribute(
        'position',
        new THREE.BufferAttribute(data.mesh.position, 3),
      )
      geometry.setAttribute(
        'normal',
        new THREE.BufferAttribute(data.mesh.normal, 3, true),
      )
      geometry.setAttribute(
        'tint',
        new THREE.BufferAttribute(data.mesh.color, 3, true),
      )
      geometry.setAttribute(
        'part',
        new THREE.BufferAttribute(data.mesh.part, 1),
      )
      geometry.setIndex(new THREE.BufferAttribute(data.mesh.index, 1))
      drawings.set(data.name, { geometry, neck: data.neck })
      listeners.forEach((listener) => listener())
    }
  })
}

/** Takes every nth step while the worker still draws the ones between. */
function step(
  ready: Drawings,
  name: string,
  at: number,
  count: number,
  nth: number,
) {
  const i = Math.floor(at) % count
  return ready.has(`${name}${i}`) ? `${name}${i}` : `${name}${i - (i % nth)}`
}

const JOINTS = 22
const LINK = 0.074

export class Runner {
  readonly object = new THREE.Group()
  pose: 'auto' | 'kneel' | 'give' | 'ring' | 'stand' = 'auto'
  wind = new THREE.Vector3(-1.1, 0.12, -0.25)
  private readonly body: THREE.Mesh
  private readonly scarves: Ribbon[]
  private stride = 0
  private moving = 0
  private readonly last = new THREE.Vector3(NaN, 0, 0)
  private facing = 0
  private lastTwo = -1
  private footfall = 0
  private readonly neck = new THREE.Vector3()

  constructor(private readonly drawings: Drawings) {
    const material = inkMaterial({ hatch: 0.35, id: 1700, fog: 0.4 })
    material.defines.HAS_TINT = ''
    this.body = new THREE.Mesh(new THREE.BufferGeometry(), material)
    this.body.frustumCulled = false
    this.object.add(this.body)
    this.scarves = [
      new Ribbon(0xe8372c, 1760, 1, 0.15),
      new Ribbon(0xc7253a, 1764, 0.72, 0.12),
    ]
  }

  attach(scene: THREE.Scene) {
    scene.add(this.object, ...this.scarves.map((s) => s.mesh))
  }

  treadmill(
    x: number,
    y: number,
    z: number,
    heading: number,
    moment: Moment,
    travelled: number,
  ) {
    this.place(x, y, z, heading, moment)
    this.stride = travelled
    this.moving = 1
    this.facing = 0
  }

  place(x: number, y: number, z: number, heading: number, moment: Moment) {
    if (Number.isNaN(this.last.x)) this.last.set(x, y, z)
    const dx = x - this.last.x
    const dz = z - this.last.z
    const distance = Math.hypot(dx, dz)
    const forward = dx * Math.cos(heading) - dz * Math.sin(heading)
    const rate = distance / Math.max(moment.delta, 0.001)
    this.moving = lerp(
      this.moving,
      rate > 0.35 ? 1 : 0,
      rate > 0.35 ? 0.5 : 0.09,
    )
    this.last.set(x, y, z)
    if (rate > 0.2) this.facing = forward < 0 ? Math.PI : 0
    this.stride += Math.min(distance, 0.4) / this.object.scale.x
    this.object.position.set(x, y, z)
    this.object.rotation.y = heading + this.facing
    this.object.updateMatrixWorld()
    if (moment.twos === this.lastTwo) return
    this.lastTwo = moment.twos
    let name = `stand${Math.floor(moment.twos / 3) % 4}`
    if (this.pose === 'kneel' || this.pose === 'give') name = this.pose
    if (this.pose === 'ring') name = `ring${Math.floor(moment.twos / 3) % 2}`
    if (this.pose === 'auto' && this.moving > 0.3) {
      name = step(this.drawings, 'run', (this.stride / 2.6) * 12, 12, 3)
      const footfall = Math.floor(this.stride / 1.3)
      if (footfall !== this.footfall) cue('step')
      this.footfall = footfall
    }
    const drawing = this.drawings.get(name) ?? this.drawings.get('stand0')
    if (!drawing) return
    this.body.geometry = drawing.geometry
    this.neck.set(...drawing.neck).applyMatrix4(this.object.matrixWorld)
    const gust = new THREE.Vector3().copy(this.wind)
    if (this.moving > 0.3)
      gust.add(
        new THREE.Vector3(
          -Math.cos(heading + this.facing),
          0,
          Math.sin(heading + this.facing),
        ).multiplyScalar(1.4),
      )
    this.scarves.forEach((s, i) =>
      s.step(
        this.neck,
        gust,
        moment.time + i * 7,
        this.object.scale.x,
        y + 0.06,
      ),
    )
  }
}

class Ribbon {
  readonly mesh: THREE.Mesh
  private readonly points = Array.from(
    { length: JOINTS },
    () => new THREE.Vector3(),
  )
  private readonly before = Array.from(
    { length: JOINTS },
    () => new THREE.Vector3(),
  )
  private started = false

  constructor(
    color: number,
    id: number,
    private readonly length: number,
    private readonly width: number,
  ) {
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(new Float32Array(JOINTS * 6), 3),
    )
    geometry.setAttribute(
      'normal',
      new THREE.BufferAttribute(new Float32Array(JOINTS * 6), 3),
    )
    const index: number[] = []
    for (let i = 0; i < JOINTS - 1; i++)
      index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2)
    geometry.setIndex(index)
    this.mesh = new THREE.Mesh(
      geometry,
      inkMaterial({ color, id, side: THREE.DoubleSide, hatch: 0.5, fog: 0.4 }),
    )
    this.mesh.frustumCulled = false
  }

  step(
    anchor: THREE.Vector3,
    wind: THREE.Vector3,
    time: number,
    scale: number,
    floor: number,
  ) {
    const link = LINK * this.length * scale
    if (!this.started || anchor.distanceTo(this.points[0]) > 2 * scale) {
      this.started = true
      this.points.forEach((p, i) => {
        p.copy(anchor).addScaledVector(wind, (i * link) / wind.length())
        this.before[i].copy(p)
      })
    }
    const velocity = new THREE.Vector3()
    this.points.forEach((p, i) => {
      if (!i) {
        p.copy(anchor)
        return
      }
      velocity.subVectors(p, this.before[i]).multiplyScalar(0.72)
      this.before[i].copy(p)
      const f = time * 7.5 - i * 0.55
      const flap = 0.5 + (i / JOINTS) * 1.5
      p.add(velocity)
      p.x += (wind.x * 0.05 + Math.sin(f * 0.7) * 0.008 * flap) * scale
      p.y += (wind.y * 0.05 - 0.018 + Math.sin(f) * 0.05 * flap) * scale
      p.z += (wind.z * 0.05 + Math.cos(f * 0.8) * 0.03 * flap) * scale
    })
    for (let pass = 0; pass < 6; pass++)
      for (let i = 1; i < JOINTS; i++) {
        const a = this.points[i - 1]
        const b = this.points[i]
        velocity.subVectors(b, a)
        const l = velocity.length() || 1
        velocity.multiplyScalar((l - link) / l)
        if (i > 1) {
          a.addScaledVector(velocity, 0.5)
          b.addScaledVector(velocity, -0.5)
        } else b.sub(velocity)
        if (b.y < floor) b.y = floor
      }
    this.redraw(time, scale)
  }

  private redraw(time: number, scale: number) {
    const position = this.mesh.geometry.getAttribute(
      'position',
    ) as THREE.BufferAttribute
    const normal = this.mesh.geometry.getAttribute(
      'normal',
    ) as THREE.BufferAttribute
    const along = new THREE.Vector3()
    const across = new THREE.Vector3()
    const n = new THREE.Vector3()
    for (let i = 0; i < JOINTS; i++) {
      along
        .subVectors(
          this.points[Math.min(i + 1, JOINTS - 1)],
          this.points[Math.max(i - 1, 0)],
        )
        .normalize()
      const roll = Math.sin(time * 2.6 - i * 0.4) * 0.6
      across.set(0, Math.cos(roll), Math.sin(roll))
      across.addScaledVector(along, -across.dot(along)).normalize()
      n.crossVectors(along, across)
      const w = this.width * scale * lerp(0.34, 0.78, Math.min(1, i / 9))
      const p = this.points[i]
      position.setXYZ(
        i * 2,
        p.x + across.x * w,
        p.y + across.y * w,
        p.z + across.z * w,
      )
      position.setXYZ(
        i * 2 + 1,
        p.x - across.x * w,
        p.y - across.y * w,
        p.z - across.z * w,
      )
      normal.setXYZ(i * 2, n.x, n.y, n.z)
      normal.setXYZ(i * 2 + 1, n.x, n.y, n.z)
    }
    position.needsUpdate = true
    normal.needsUpdate = true
  }
}

export class Dog {
  readonly mesh: THREE.Mesh
  pose: 'run' | 'sit' | 'curl' = 'run'
  private stride = 0
  private moving = 0
  private readonly last = new THREE.Vector3(NaN, 0, 0)
  private facing = 0

  constructor(private readonly drawings: Drawings) {
    const material = inkMaterial({ hatch: 0.35, id: 1780, fog: 0.4 })
    material.defines.HAS_TINT = ''
    this.mesh = new THREE.Mesh(new THREE.BufferGeometry(), material)
    this.mesh.frustumCulled = false
  }

  place(x: number, y: number, z: number, heading: number, moment: Moment) {
    if (Number.isNaN(this.last.x)) this.last.set(x, y, z)
    const dx = x - this.last.x
    const dz = z - this.last.z
    const distance = Math.hypot(dx, dz)
    const rate = distance / Math.max(moment.delta, 0.001)
    this.moving = lerp(
      this.moving,
      rate > 0.35 ? 1 : 0,
      rate > 0.35 ? 0.5 : 0.07,
    )
    if (rate > 0.2)
      this.facing =
        dx * Math.cos(heading) - dz * Math.sin(heading) < 0 ? Math.PI : 0
    this.stride += Math.min(distance, 0.4) / this.mesh.scale.x
    this.last.set(x, y, z)
    this.mesh.position.set(x, y, z)
    this.mesh.rotation.y = heading + this.facing
    let name = `dogsit${Math.floor(moment.twos / 2) % 2}`
    if (this.pose === 'curl') name = 'dogcurl'
    if (this.pose === 'run' && this.moving > 0.3)
      name = step(this.drawings, 'dogrun', (this.stride / 1.5) * 8, 8, 4)
    const drawing = this.drawings.get(name) ?? this.drawings.get('dogsit0')
    if (drawing) this.mesh.geometry = drawing.geometry
  }
}
