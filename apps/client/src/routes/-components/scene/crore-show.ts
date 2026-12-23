import * as THREE from 'three'

import type { CameraRig } from './camera-rig'
import { easeInOut, tween, wait } from './clock'
import type { Desk } from './desk'
import { createField, type Field } from './field'
import { reducedMotion } from './motion'
import { playDrum } from './sound'
import type { Stage } from './stage'

export const CRORE = 10_000_000

type CroreShowOptions = {
  stage: Stage
  desk: Desk
  rig: CameraRig
  onCount: (count: number) => void
  onDone: () => void
}

export function createCroreShow({ stage, desk, rig, onCount, onDone }: CroreShowOptions) {
  const { scene, camera, sun, wide } = stage
  const sunlight = sun.intensity
  let field: Field | null = null
  let drum = 0

  function setDaylight(open: number) {
    sun.intensity = sunlight * (1 - open)
    sun.castShadow = open < 1
    wide.intensity = 3.1 * open
  }

  async function start() {
    if (field) return
    desk.leave()
    const current = createField(scene, camera.aspect)
    field = current
    const running = () => field === current
    const top = rig.fieldView(current.width, current.depth)
    if (reducedMotion.matches) {
      desk.root.visible = false
      desk.root.position.y = -7
      current.uniforms.uClock.value = 40.2
      current.uniforms.uSpell.value = 1
      rig.jumpTo(top)
      setDaylight(1)
      onCount(CRORE)
      onDone()
      return
    }
    onCount(desk.count)
    current.uniforms.uClock.value = -1.1
    void tween(0.55, (t) => {
      if (!running()) return
      desk.root.position.y = -easeInOut(t) * 7
      desk.root.visible = t < 1
      setDaylight(t)
    })
    await rig.flyTo({ target: new THREE.Vector3(0, 1, -7), pitch: 0.4, distance: desk.layout.portrait ? 58 : 40 }, 1.1)
    if (!running()) return
    void tween(5.6, (t) => {
      if (running()) onCount(Math.round(desk.count + (CRORE - desk.count) * Math.pow(t, 3)))
    })
    await wait(0.8)
    if (!running()) return
    void tween(4.2, (t) => (current.uniforms.uSpell.value = THREE.MathUtils.smoothstep(t, 0.45, 0.95)))
    await rig.flyTo(top, 4.2)
    if (running()) await wait(0.6)
    if (running()) onDone()
  }

  function stop() {
    if (!field) return
    field.dispose()
    field = null
    desk.root.visible = true
    desk.root.position.y = 0
    setDaylight(0)
  }

  function update(delta: number) {
    if (!field || reducedMotion.matches) return
    field.uniforms.uClock.value += delta
    drum -= delta
    if (drum > 0 || field.uniforms.uClock.value < 0) return
    playDrum(0.12)
    drum = 0.03 + Math.random() * 0.06
  }

  function press(point: THREE.Vector3) {
    if (!field) return
    field.uniforms.uPointer.value.set(point.x, point.z)
    field.uniforms.uPointerForce.value = 1
  }

  return { start, stop, update, press, isOn: () => field !== null }
}
