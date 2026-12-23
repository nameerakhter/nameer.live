import * as THREE from 'three'

import { CASE_STUDIES } from '../portfolio-data'
import { findStudy, type Spot } from '../sheets'

import { createCameraRig } from './camera-rig'
import { advanceTweens, stopTweens } from './clock'
import { createCroreShow } from './crore-show'
import { createDesk } from './desk'
import { LANDSCAPE, PORTRAIT } from './layouts'
import { DISPLAY, TEXT } from './lettering'
import { reducedMotion } from './motion'
import { watchPointer } from './pointer'
import { createSharpness } from './sharpness'
import { createStage } from './stage'
import { COUNTER } from './tray'

export const TRAY_ORDER = [COUNTER, ...CASE_STUDIES.map(({ id }) => id)]

export type DeskSceneOptions = {
  container: HTMLElement
  labels: HTMLElement
  portrait: boolean
  count: number
  onGo: (spot: Spot) => void
  onTurn: () => void
  onCount: (count: number) => void
  onCroreCount: (count: number) => void
  onCroreDone: () => void
  onWrite: () => void
  onLost: () => void
}

export async function createDeskScene(options: DeskSceneOptions) {
  await Promise.all([document.fonts.load(`400 40px ${DISPLAY}`, 'Nameer'), document.fonts.load(`800 40px ${TEXT}`, 'Nameer')])
  const { container, labels, portrait } = options
  const canvas = document.createElement('canvas')
  canvas.className = 'size-full touch-none'
  const stage = createStage(canvas)
  const { camera, renderer, scene } = stage
  container.append(canvas)

  let spot: Spot = {}
  let started = false
  const layout = portrait ? PORTRAIT : LANDSCAPE
  const desk = createDesk({ stage, layout, count: options.count, onStamp: handleStamp })
  const rig = createCameraRig(camera, layout)
  const show = createCroreShow({ stage, desk, rig, onCount: options.onCroreCount, onDone: options.onCroreDone })
  const sharpness = createSharpness(renderer)
  const pointer = watchPointer({
    canvas,
    camera,
    desk,
    show,
    canTurn: () => findStudy(spot.open) !== undefined,
    onPick: pick,
    onTurn: options.onTurn,
  })

  function handleStamp(count: number, x: number, z: number) {
    options.onCount(count)
    if (spot.open === 'contact' && Math.hypot(x - layout.target.x, z - layout.target.z) < 1.4) options.onWrite()
  }

  function pick(id: string) {
    if (id !== COUNTER) options.onGo({ open: id })
    else if (spot.open) options.onGo({})
    else desk.open({})
  }

  function goTo(next: Spot) {
    const first = !started
    started = true
    const returning = show.isOn()
    spot = next
    if (next.open === 'crore') {
      void show.start()
      return
    }
    show.stop()
    const view = rig.deskView(next.open !== undefined, container.clientHeight)
    if (first) rig.jumpTo(view)
    else {
      if (returning) rig.jumpTo({ ...view, distance: view.distance * 1.6 })
      void rig.flyTo(view, 0.9)
    }
    desk.open(next)
  }

  function resize() {
    camera.aspect = container.clientWidth / container.clientHeight
    camera.updateProjectionMatrix()
    sharpness.resize(container.clientWidth, container.clientHeight)
    if (!show.isOn()) rig.jumpTo(rig.deskView(spot.open !== undefined, container.clientHeight))
  }

  const mark = new THREE.Vector3()
  const across = (point: THREE.Vector3) => ((mark.copy(point).project(camera).x + 1) / 2) * container.clientWidth

  function placeLabels() {
    const [first, second] = desk.stamps
    const pitch = across(second.home) - across(first.home)
    desk.stamps.forEach((stamp, i) => {
      const label = labels.children[i]
      if (!(label instanceof HTMLElement)) return
      mark.copy(stamp.home)
      mark.z += 1.3
      mark.project(camera)
      const x = ((mark.x + 1) / 2) * container.clientWidth
      const y = ((1 - mark.y) / 2) * container.clientHeight
      label.style.width = `${pitch}px`
      label.style.transform = `translate(-50%, 0) translate(${x}px, ${y}px)`
      label.toggleAttribute('data-hover', stamp.id === pointer.hovered)
    })
  }

  let last = performance.now()
  function frame(now: number) {
    const delta = Math.min((now - last) / 1000, 1 / 30)
    last = now
    advanceTweens(delta)
    desk.update(delta)
    show.update(delta)
    sharpness.update(now)
    rig.update(delta, pointer.position, show.isOn() || reducedMotion.matches ? 0 : desk.shake, show.isOn())
    renderer.render(scene, camera)
    placeLabels()
  }

  function handleLost(event: Event) {
    event.preventDefault()
    options.onLost()
  }

  const observer = new ResizeObserver(resize)
  observer.observe(container)
  canvas.addEventListener('webglcontextlost', handleLost)
  resize()

  return {
    goTo(next: Spot) {
      goTo(next)
      renderer.setAnimationLoop(frame)
    },
    fresh: () => desk.open({}),
    nudge: desk.nudge,
    save: desk.save,
    stampAnywhere() {
      if (show.isOn()) return
      const spread = () => (Math.random() - 0.5) * 0.8
      desk.hand.press(new THREE.Vector3(spread() * layout.width, 0, spread() * layout.height))
      desk.hand.release()
    },
    dispose() {
      renderer.setAnimationLoop(null)
      observer.disconnect()
      canvas.removeEventListener('webglcontextlost', handleLost)
      pointer.dispose()
      stopTweens()
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    },
  }
}

export type DeskScene = Awaited<ReturnType<typeof createDeskScene>>
