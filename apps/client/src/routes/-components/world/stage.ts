import * as THREE from 'three'

import { createPeopleCounter } from './counter'
import { BASE, buildLamps, LEDGE, TIER_H } from './layout'
import { createPipeline, POOL } from './pipeline'
import { createScrollClock } from './scroll-clock'
import type { Assets } from './textures'
import { createShot, readTimeline } from './timeline'

export type StageOptions = {
  canvas: HTMLCanvasElement
  chapters: readonly HTMLElement[]
  assets: Assets
  calm: boolean
  onFrame: (frame: { people: number; hours: number }) => void
}

const STILLS = [
  0, 0.45, 1.2, 1.7, 2.3, 2.65, 3.35, 4.35, 5.3, 6.25, 6.6, 7.4, 8, 8.7,
]
const JUMP = 0.8
const MAX_PIXEL_RATIO = 1.25
const POINTER_REST = 4
const WALL = new THREE.Plane().setFromNormalAndCoplanarPoint(
  new THREE.Vector3(0, LEDGE / TIER_H, 1).normalize(),
  new THREE.Vector3(0, 0, -BASE),
)

export function createStage({
  canvas,
  chapters,
  assets,
  calm,
  onFrame,
}: StageOptions) {
  const coarse = matchMedia('(pointer: coarse)').matches
  const pipeline = createPipeline(canvas, assets, coarse)
  const clock = createScrollClock(chapters)
  const countPeople = createPeopleCounter(buildLamps())
  const shot = createShot()
  const hero = createShot()
  const pointer = new THREE.Vector2()
  const lean = new THREE.Vector2()
  const ray = new THREE.Raycaster()
  const surface = new THREE.Plane(new THREE.Vector3(0, 1, 0))
  const hit = new THREE.Vector3()
  const drop = new THREE.Vector3()
  const query = new THREE.Vector2(0, 13)
  let scale = Math.min(devicePixelRatio, MAX_PIXEL_RATIO)
  let time = 12
  let last = performance.now()
  let position = settle(clock.read())
  let rested = POINTER_REST
  let stirred = false
  let dip = 0
  let slow = 0

  const portrait = () => canvas.clientWidth < canvas.clientHeight
  const resize = () => {
    clock.measure()
    readTimeline(0, portrait(), hero)
    pipeline.resize(canvas.clientWidth, canvas.clientHeight, scale, hero)
  }
  const follow = (event: PointerEvent) => {
    pointer.set(
      (event.clientX / canvas.clientWidth) * 2 - 1,
      1 - (event.clientY / canvas.clientHeight) * 2,
    )
    rested = 0
    stirred = true
  }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  observer.observe(document.body)
  addEventListener('pointermove', follow, { passive: true })
  addEventListener('pointerdown', follow, { passive: true })
  resize()
  pipeline.warm()
  pipeline.renderer.setAnimationLoop(drawFrame)

  return () => {
    pipeline.renderer.setAnimationLoop(null)
    pipeline.renderer.dispose()
    observer.disconnect()
    removeEventListener('pointermove', follow)
    removeEventListener('pointerdown', follow)
  }

  function settle(t: number) {
    return calm
      ? STILLS.reduce((a, b) => (Math.abs(b - t) < Math.abs(a - t) ? b : a))
      : t
  }

  function drawFrame(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    rested += dt
    if (!calm) time += dt

    const goal = settle(clock.read())
    if (Math.abs(goal - position) > JUMP || (calm && goal !== position)) {
      position = goal
      dip = 1
    }
    position += (goal - position) * (1 - Math.exp(-dt * 5))
    dip = Math.max(0, dip - dt * 1.8)
    readTimeline(position, portrait(), shot)

    if (!calm) lean.lerp(pointer, 1 - Math.exp(-dt * 2.5))
    const reach =
      shot.signal > 0 ? 0.3 : Math.min(1, shot.eye.distanceTo(shot.target) / 24)
    shot.eye.x += lean.x * 1.1 * reach
    shot.eye.y += lean.y * 0.5 * reach

    if (shot.query.w > 0) aimQuery(dt)
    stirWater(dt)
    pipeline.render(shot, time, 1 - dip, drop)
    onFrame({
      people: countPeople(shot.ignite),
      hours: THREE.MathUtils.smoothstep(position, 5.04, 5.56),
    })
    adapt(dt)
  }

  function aimQuery(dt: number) {
    const wander = calm ? 0 : time
    hit.set(
      Math.sin(wander * 0.47) * 9 * Math.min(1, pipeline.camera.aspect),
      13 + Math.cos(wander * 0.36) * 6.5,
      0,
    )
    if (rested < POINTER_REST) {
      ray.setFromCamera(pointer, pipeline.camera)
      ray.ray.intersectPlane(WALL, hit)
    }
    query.x += (hit.x - query.x) * (1 - Math.exp(-dt * 5))
    query.y += (hit.y - query.y) * (1 - Math.exp(-dt * 5))
    shot.query.x = query.x
    shot.query.y = query.y
  }

  function stirWater(dt: number) {
    drop.z = 0
    if (calm) return
    if (stirred) {
      stirred = false
      surface.constant = -shot.water
      ray.setFromCamera(pointer, pipeline.camera)
      if (ray.ray.intersectPlane(surface, hit))
        drop.set(hit.x / (POOL * 2) + 0.5, hit.z / (POOL * 2) + 0.5, 0.05)
    } else if (Math.random() < dt * 0.5) {
      drop.set(0.32 + Math.random() * 0.36, 0.32 + Math.random() * 0.36, 0.12)
    }
  }

  function adapt(dt: number) {
    slow = dt > 0.024 && !document.hidden ? slow + 1 : Math.max(0, slow - 1)
    if (slow < 40 || scale <= 0.6) return
    scale = Math.max(0.6, scale * 0.8)
    slow = 0
    resize()
  }
}
