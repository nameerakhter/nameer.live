import * as THREE from 'three'

import { easeInOut, tween } from './clock'
import type { Layout } from './layouts'
import { reducedMotion } from './motion'

export type View = {
  target: THREE.Vector3
  pitch: number
  distance: number
}

export function createCameraRig(camera: THREE.PerspectiveCamera, { portrait }: Layout) {
  const view: View = { target: new THREE.Vector3(), pitch: 1, distance: 40 }
  const sway = new THREE.Vector2()

  const halfAngle = () => Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))

  function deskView(close: boolean, height: number): View {
    const roomy = portrait ? 800 : 560
    const crowding = 1 + Math.max(1 - height / roomy, 0) * 0.8
    const width = portrait ? 10.3 : close ? 19.8 : 20.4
    const depth = portrait ? 26.2 : 16.4
    const pitch = portrait ? 1.12 : close ? 1.04 : 0.98
    const distance = crowding * Math.max(width / 2 / (halfAngle() * camera.aspect), (depth * Math.sin(pitch)) / 2 / halfAngle())
    return { target: new THREE.Vector3(0, 0, portrait ? -2.35 : -1.25), pitch, distance }
  }

  function fieldView(width: number, depth: number): View {
    const distance = Math.max(depth / 2 / halfAngle(), width / 2 / (halfAngle() * camera.aspect)) * 0.86
    return { target: new THREE.Vector3(0, 0, depth * 0.02), pitch: Math.PI / 2 - 0.001, distance }
  }

  function flyTo(next: View, seconds: number) {
    const from = { ...view, target: view.target.clone() }
    return tween(reducedMotion.matches ? 0.01 : seconds, (t) => {
      const e = easeInOut(t)
      view.target.lerpVectors(from.target, next.target, e)
      view.pitch = THREE.MathUtils.lerp(from.pitch, next.pitch, e)
      view.distance = from.distance * Math.pow(next.distance / from.distance, e)
    })
  }

  function update(delta: number, pointer: THREE.Vector2, shake: number, steady: boolean) {
    if (!reducedMotion.matches) sway.lerp(pointer, 1 - Math.exp(-delta * 3))
    const orbit = steady ? 0 : sway.x * 0.035
    const pitch = Math.min(view.pitch + (steady ? 0 : sway.y * 0.02), Math.PI / 2 - 0.001)
    camera.position.set(
      view.target.x + Math.sin(orbit) * Math.cos(pitch) * view.distance,
      view.target.y + Math.sin(pitch) * view.distance,
      view.target.z + Math.cos(orbit) * Math.cos(pitch) * view.distance,
    )
    camera.lookAt(view.target)
    const now = performance.now()
    camera.position.y += Math.sin(now * 0.075) * shake
    camera.rotation.z += Math.sin(now * 0.061) * shake * 0.012
  }

  return { deskView, fieldView, flyTo, update, jumpTo: (next: View) => Object.assign(view, next) }
}

export type CameraRig = ReturnType<typeof createCameraRig>
