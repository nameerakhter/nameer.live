import * as THREE from 'three'

import type { Drawing } from '../../../../-components/story/figure-worker'
import {
  Dog,
  type Drawings,
  Runner,
} from '../../../../-components/story/figures'
import type { Moment } from '../../../../-components/story/types'

import { CRANK_POSES, RUNNER } from './measures'

const IDLE = ['stand0', 'stand1', 'stand2', 'stand3']

export class Showman {
  readonly object = new THREE.Scene()
  private readonly drawings: Drawings = new Map()
  private readonly runner = new Runner(this.drawings)
  private readonly dog = new Dog(this.drawings)
  private readonly worker = new Worker(
    new URL('./figure-worker.ts', import.meta.url),
    { type: 'module' },
  )

  constructor(onReady: () => void, onFail: () => void) {
    this.runner.object.scale.setScalar(RUNNER.scale)
    this.runner.wind.set(0.8, -0.12, -0.35)
    this.runner.attach(this.object)
    this.dog.mesh.scale.setScalar(1.35)
    this.dog.pose = 'sit'
    this.object.add(this.dog.mesh)
    this.object.visible = false
    this.worker.onerror = onFail
    this.worker.onmessage = ({ data }: MessageEvent<Drawing | 'done'>) => {
      if (data !== 'done') {
        this.keep(data)
        return
      }
      this.worker.terminate()
      this.object.visible = true
      onReady()
    }
  }

  update(angle: number, moment: Moment) {
    const turn = Math.round((-angle / Math.PI / 2) * CRANK_POSES)
    const index = ((turn % CRANK_POSES) + CRANK_POSES) % CRANK_POSES
    const drawing = this.drawings.get(`crank${index}`)
    if (!drawing) return
    IDLE.forEach((name) => this.drawings.set(name, drawing))
    this.runner.place(RUNNER.x, 0, RUNNER.z, Math.PI, moment)
    this.dog.place(-0.7, 0, 1.5, 0.2, moment)
  }

  dispose() {
    this.worker.terminate()
  }

  private keep({ name, mesh, neck }: Drawing) {
    const geometry = new THREE.BufferGeometry()
    const add = (key: string, data: ArrayLike<number>, unit = false) =>
      geometry.setAttribute(
        key,
        new THREE.BufferAttribute(data as THREE.TypedArray, 3, unit),
      )
    add('position', mesh.position)
    add('normal', mesh.normal, true)
    add('tint', mesh.color, true)
    geometry.setAttribute('part', new THREE.BufferAttribute(mesh.part, 1))
    geometry.setIndex(new THREE.BufferAttribute(mesh.index, 1))
    this.drawings.set(name, { geometry, neck })
  }
}
