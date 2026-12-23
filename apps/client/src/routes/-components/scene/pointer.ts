import * as THREE from 'three'

import type { createCroreShow } from './crore-show'
import type { Desk } from './desk'
import { wakeSound } from './sound'

type PointerOptions = {
  canvas: HTMLCanvasElement
  camera: THREE.PerspectiveCamera
  desk: Desk
  show: ReturnType<typeof createCroreShow>
  canTurn: () => boolean
  onPick: (id: string) => void
  onTurn: () => void
}

export function watchPointer({ canvas, camera, desk, show, canTurn, onPick, onTurn }: PointerOptions) {
  const { width, height } = desk.layout
  const position = new THREE.Vector2()
  const raycaster = new THREE.Raycaster()
  const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
  const hit = new THREE.Vector3()
  const box = new THREE.Box3()
  const listeners = new AbortController()
  const { signal } = listeners
  let hovered = ''

  function aim(event: PointerEvent) {
    const bounds = canvas.getBoundingClientRect()
    position.set(((event.clientX - bounds.left) / bounds.width) * 2 - 1, 1 - ((event.clientY - bounds.top) / bounds.height) * 2)
    raycaster.setFromCamera(position, camera)
    return raycaster.ray.intersectPlane(ground, hit) ?? hit.set(0, 0, 0)
  }

  function stampUnderPointer() {
    const spot = new THREE.Vector3()
    let nearest: { id: string; distance: number } | null = null
    for (const { id, group, home } of desk.stamps) {
      if (group.position.distanceTo(home) > 1.4) continue
      const { x, y, z } = group.position
      box.min.set(x - 1.05, y, z - 0.8)
      box.max.set(x + 1.05, y + 3, z + 1)
      const distance = raycaster.ray.intersectBox(box, spot)?.distanceTo(camera.position)
      if (distance && (!nearest || distance < nearest.distance)) nearest = { id, distance }
    }
    return nearest?.id ?? ''
  }

  const onCorner = ({ x, z }: THREE.Vector3) =>
    canTurn() && x > width / 2 - 1.1 && x < width / 2 + 0.2 && z > height / 2 - 1.1 && z < height / 2 + 0.2

  function handleMove(event: PointerEvent) {
    const point = aim(event)
    if (show.isOn()) {
      canvas.style.cursor = 'default'
      show.press(point)
      return
    }
    const target = event.buttons ? '' : stampUnderPointer()
    const corner = !event.buttons && onCorner(point)
    canvas.style.cursor = target || corner ? 'pointer' : point.z > -height / 2 ? 'none' : 'default'
    if (target && target !== hovered) desk.nudge(target)
    hovered = target
    if (!target && !corner) desk.hand.move(point)
  }

  function handleDown(event: PointerEvent) {
    const point = aim(event)
    if (show.isOn()) {
      show.press(point)
      return
    }
    if (event.button !== 0) return
    const target = stampUnderPointer()
    if (target) {
      onPick(target)
      return
    }
    if (onCorner(point)) {
      onTurn()
      return
    }
    if (Math.abs(point.x) > width / 2 + 1 || Math.abs(point.z) > height / 2 + 0.6) return
    canvas.setPointerCapture(event.pointerId)
    desk.hand.press(point)
  }

  canvas.addEventListener('pointermove', handleMove, { signal })
  canvas.addEventListener('pointerdown', handleDown, { signal })
  canvas.addEventListener('pointerup', desk.hand.release, { signal })
  canvas.addEventListener('pointercancel', desk.hand.release, { signal })
  canvas.addEventListener('wheel', (event) => desk.hand.spin(event.deltaY * 0.002), { signal, passive: true })
  window.addEventListener('pointerdown', wakeSound, { signal })

  return {
    position,
    dispose: () => listeners.abort(),
    get hovered() {
      return hovered
    },
  }
}
