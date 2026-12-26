import { loadDrawings } from '../../../../-components/story/figures'
import { shared } from '../../../../-components/story/ink-material'
import { clamp } from '../../../../-components/story/math'
import { Stage } from '../../../../-components/story/stage'
import type { Shot } from '../../../../-components/story/types'

import { postOfficeShot } from './post-office'

const ARRIVAL_SECONDS = 5.6
const SMALL = '(max-aspect-ratio: 11/10), (max-height: 520px)'
const MAX_PIXELS = 2_400_000
const NEEDED = ['stand0', 'run11', 'dogsit0', 'dogrun7', 'give']

export class PostPlayer {
  private readonly stage: Stage
  private readonly loader: ReturnType<typeof loadDrawings>
  private readonly resizer: ResizeObserver
  private readonly watcher: IntersectionObserver
  private readonly abort = new AbortController()
  private readonly pointer = { x: 0, y: 0 }
  private readonly aim = { x: 0, y: 0 }
  private readonly still = window.matchMedia('(prefers-reduced-motion: reduce)')
    .matches
  private shot: Shot | undefined
  private width = 1
  private height = 1
  private age = 0
  private last = 0
  private quality = 1
  private slow = 0
  private counted = 0
  private paused = false
  private visible = true

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly onDrawn: (drawn: boolean) => void,
  ) {
    this.stage = new Stage(canvas)
    this.loader = loadDrawings(() => this.build())
    this.loader.ready.catch(() => onDrawn(false))
    const { signal } = this.abort
    window.addEventListener(
      'pointermove',
      (event) => {
        this.pointer.x = (event.clientX / window.innerWidth) * 2 - 1
        this.pointer.y = 1 - (event.clientY / window.innerHeight) * 2
      },
      { signal, passive: true },
    )
    canvas.addEventListener('webglcontextlost', () => onDrawn(false), {
      signal,
    })
    this.resizer = new ResizeObserver(() => this.measure())
    this.resizer.observe(canvas)
    this.watcher = new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting
      this.run()
    })
    this.watcher.observe(canvas)
    this.measure()
  }

  pause(paused: boolean) {
    this.paused = paused
    this.run()
  }

  dispose() {
    this.abort.abort()
    this.resizer.disconnect()
    this.watcher.disconnect()
    this.loader.stop()
    this.stage.renderer.setAnimationLoop(null)
    this.stage.dispose()
  }

  private build() {
    if (this.shot || !NEEDED.every((n) => this.loader.drawings.has(n))) return
    this.shot = postOfficeShot(this.loader.drawings)
    const arrived = this.still || window.matchMedia(SMALL).matches
    this.age = arrived ? ARRIVAL_SECONDS : 0
    this.frame(performance.now())
    this.onDrawn(true)
    this.run()
  }

  private run() {
    const moving = this.shot && this.visible && !this.paused && !this.still
    this.last = performance.now()
    this.stage.renderer.setAnimationLoop(moving ? this.frame : null)
  }

  private measure() {
    this.width = this.canvas.clientWidth || 1
    this.height = this.canvas.clientHeight || 1
    const limit = Math.sqrt(MAX_PIXELS / (this.width * this.height))
    const ratio = Math.min(window.devicePixelRatio, 2, limit) * this.quality
    this.stage.resize(this.width, this.height, Math.max(0.75, ratio))
    if (this.shot) this.frame(performance.now())
  }

  private readonly frame = (now: number) => {
    const { shot } = this
    if (!shot) return
    const delta = clamp((now - this.last) / 1000, 0.001, 0.1)
    this.last = now
    this.age += delta
    const ease = 1 - Math.exp(-delta * 4)
    this.aim.x += (this.pointer.x - this.aim.x) * ease
    this.aim.y += (this.pointer.y - this.aim.y) * ease
    const time = this.still ? 4 : now / 1000
    shared.uTime.value = time
    shared.uBoil.value = Math.floor(time * 6) % 5
    shot.camera.aspect = this.width / this.height
    shot.update({
      progress: clamp(this.age / ARRIVAL_SECONDS),
      time,
      twos: Math.floor(time * 12),
      delta,
      speed: 0,
      pointer: { ...this.aim, active: false },
      aspect: shot.camera.aspect,
    })
    shot.camera.updateProjectionMatrix()
    this.stage.draw(shot)
    this.balance(delta)
  }

  private balance(delta: number) {
    this.counted++
    if (delta > 0.021) this.slow++
    if (this.counted < 60) return
    if (this.slow > 30 && this.quality > 0.55 && this.age > 3) {
      this.quality *= 0.85
      this.measure()
    }
    this.counted = 0
    this.slow = 0
  }
}
