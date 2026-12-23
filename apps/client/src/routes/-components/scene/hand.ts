import * as THREE from 'three'

import { easeIn, easeOut, tween, wait } from './clock'
import type { Layout } from './layouts'
import { reducedMotion } from './motion'
import { playPeel, playPick } from './sound'
import type { Stamp } from './stamps'

const HOVER = 0.85
const SMEAR_STEP = 0.045

type HandOptions = {
  layout: Layout
  print: (stamp: Stamp, x: number, z: number, strength: number, rotation: number) => void
  onSlam: (stamp: Stamp, x: number, z: number, byVisitor: boolean) => void
}

export function createHand({ layout, print, onSlam }: HandOptions) {
  const position = new THREE.Vector3(layout.target.x, HOVER, layout.target.z)
  const velocity = new THREE.Vector2()
  const aim = new THREE.Vector2(layout.target.x, layout.target.z)
  const lastSmear = new THREE.Vector2()
  let held: Stamp | null = null
  let pressed = false
  let guided = true
  let slamming = false
  let touching = false
  let queued = false
  let turn = 0.05

  function pick(next: Stamp) {
    if (held === next) return
    if (held) {
      held.hop = 1.2
      held.body.scale.setScalar(1)
    }
    held = next
    turn = (Math.random() - 0.5) * 0.2
    position.set(next.home.x, next.hop, next.home.z)
    velocity.set(0, 0)
    slamming = false
    touching = false
    queued = false
    playPick()
  }

  async function slam(strength: number, byVisitor: boolean) {
    if (!held || slamming) return
    const stamp = held
    slamming = true
    const { x, y: from, z } = position
    if (!reducedMotion.matches) {
      await tween(0.055, (t) => (position.y = from + 0.35 * easeOut(t)))
      await tween(0.075, (t) => (position.y = (from + 0.35) * (1 - easeIn(t))))
      if (held !== stamp) return
    }
    position.set(x, 0, z)
    print(stamp, x, z, strength * (0.8 + Math.random() * 0.35), turn)
    lastSmear.set(x, z)
    touching = true
    onSlam(stamp, x, z, byVisitor)
    if (!reducedMotion.matches) {
      await tween(0.13, (t) => {
        const squash = Math.sin(t * Math.PI) * 0.055
        stamp.body.scale.set(1 + squash * 0.5, 1 - squash, 1 + squash * 0.5)
      })
    }
    while (pressed && held === stamp) await wait(0.016)
    if (held !== stamp) return
    touching = false
    playPeel()
    turn = (Math.random() - 0.5) * 0.42
    if (!reducedMotion.matches) {
      await tween(0.16, (t) => {
        if (held === stamp) position.y = HOVER * easeOut(t)
      })
    }
    if (held !== stamp) return
    position.y = HOVER
    slamming = false
    if (!queued) return
    queued = false
    position.x = aim.x
    position.z = aim.y
    await slam(1, true)
  }

  function guide(x: number, z: number) {
    guided = true
    aim.set(x, z)
  }

  function jumpTo(x: number, z: number, rotation: number) {
    position.set(x, HOVER, z)
    aim.set(x, z)
    turn = rotation
  }

  function move(point: THREE.Vector3) {
    guided = false
    aim.set(
      THREE.MathUtils.clamp(point.x, -layout.width / 2 + 0.3, layout.width / 2 - 0.3),
      THREE.MathUtils.clamp(point.z, -layout.height / 2 + 0.3, layout.height / 2 - 0.3),
    )
  }

  function press(point: THREE.Vector3) {
    if (!held) return
    move(point)
    if (slamming) {
      queued = !touching
      return
    }
    pressed = true
    position.x = aim.x
    position.z = aim.y
    void slam(1, true)
  }

  function smear(stamp: Stamp) {
    const distance = Math.hypot(aim.x - lastSmear.x, aim.y - lastSmear.y)
    if (distance < SMEAR_STEP) return
    const steps = Math.min(Math.ceil(distance / SMEAR_STEP), 20)
    for (let i = 1; i <= steps; i++) {
      const t = i / steps
      print(stamp, THREE.MathUtils.lerp(lastSmear.x, aim.x, t), THREE.MathUtils.lerp(lastSmear.y, aim.y, t), 0.055, turn)
    }
    lastSmear.copy(aim)
    position.x = aim.x
    position.z = aim.y
  }

  function follow(delta: number) {
    if (touching) {
      velocity.multiplyScalar(0.8)
      return
    }
    if (reducedMotion.matches) {
      if (!slamming) position.set(aim.x, HOVER, aim.y)
      return
    }
    if (slamming) return
    position.y += (HOVER - position.y) * (1 - Math.exp(-delta * 9))
    velocity.x += ((aim.x - position.x) * 240 - velocity.x * 24) * delta
    velocity.y += ((aim.y - position.z) * 240 - velocity.y * 24) * delta
    position.x += velocity.x * delta
    position.z += velocity.y * delta
  }

  function update(delta: number, now: number) {
    if (!held) return
    if (pressed && touching) smear(held)
    follow(delta)
    const idle = guided && !slamming && !reducedMotion.matches ? Math.sin(now * 2.6) * 0.12 : 0
    held.group.position.set(position.x, position.y + 0.03 + idle, position.z)
    held.group.rotation.y = turn
    const lean = Math.min(position.y / HOVER, 1)
    const { rotation } = held.body
    rotation.x += (THREE.MathUtils.clamp(-velocity.y * 0.022, -0.4, 0.4) * lean - rotation.x) * 0.25
    rotation.z += (THREE.MathUtils.clamp(velocity.x * 0.022, -0.4, 0.4) * lean - rotation.z) * 0.25
  }

  return {
    pick,
    slam,
    guide,
    jumpTo,
    move,
    press,
    update,
    release: () => (pressed = false),
    spin: (amount: number) => (turn += amount),
    isGuided: () => guided,
    get held() {
      return held
    },
  }
}
