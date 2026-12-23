import * as THREE from 'three'

import { EXPERIENCE } from '../portfolio-data'
import { findStudy, type Spot } from '../sheets'

import { easeIn, easeInOut, easeOut, tween, wait } from './clock'
import { occluders } from './contact-shade'
import { contentFor, experienceRows } from './content'
import { createCounterDie, nameDie, yearDie } from './dies'
import { createHand } from './hand'
import type { Layout } from './layouts'
import { NAME_INK, YEAR_INK } from './looks'
import { reducedMotion } from './motion'
import { loadImage } from './prints'
import { createSheet } from './sheet'
import { playPaper, playPeel, playRattle, playThump } from './sound'
import type { Stage } from './stage'
import { createStamp, type Stamp } from './stamps'
import { COUNTER, createTray } from './tray'

type DeskOptions = {
  stage: Stage
  layout: Layout
  count: number
  onStamp: (count: number, x: number, z: number) => void
}

export function createDesk({ stage, layout, count: initialCount, onStamp }: DeskOptions) {
  const time = { value: 1 }
  const root = new THREE.Group()
  stage.scene.add(root)
  const sheet = createSheet(stage.renderer, layout, time)
  root.add(sheet.group)

  let count = initialCount
  let shake = 0
  let empty = true
  let wanted: Spot | null = null
  let busy = false
  let away = false

  const counter = createCounterDie(count + 1)
  const tray = createTray(counter.texture, layout)
  const nameStamp = createStamp({ id: 'name', die: nameDie(layout.portrait), ink: NAME_INK, width: layout.name.width, height: layout.name.height, round: false })
  const yearStamp = createStamp({ id: 'year', die: yearDie(EXPERIENCE[0].year), ink: YEAR_INK, width: 2.75, height: 1.26, round: false })
  const yearDies = EXPERIENCE.map(({ year }) => yearDie(year))
  const passing = [nameStamp, yearStamp]
  for (const stamp of passing) stamp.group.visible = false
  for (const stamp of [...tray.stamps, ...passing]) root.add(stamp.group)
  for (const die of [...tray.stamps.map((stamp) => stamp.die), nameStamp.die, ...yearDies]) stage.renderer.initTexture(die)

  const hand = createHand({ layout, print, onSlam: handleSlam })
  const interrupted = () => away || wanted !== null

  function print(stamp: Stamp, x: number, z: number, strength: number, rotation: number) {
    sheet.ink.stamp({ die: stamp.die, color: stamp.ink, x, z, width: stamp.width, height: stamp.height, rotation, strength }, time.value)
  }

  function handleSlam(stamp: Stamp, x: number, z: number, byVisitor: boolean) {
    impact(stamp, x, z, 1)
    if (!byVisitor) return
    onStamp(++count, x, z)
    void wait(0.12).then(() => counter.set(count + 1))
  }

  function impact(stamp: Stamp, x: number, z: number, size: number) {
    playThump(size, 1.15 - size * 0.12 + (stamp.id.length % 5) * 0.05)
    if (reducedMotion.matches) return
    shake = Math.min(shake + 0.05 + size * 0.05, 0.4)
    playRattle(tray.rattle(x, z, size, hand.held))
  }

  function open(spot: Spot) {
    away = false
    wanted = spot
    if (!busy) void work()
  }

  async function work() {
    busy = true
    while (wanted) {
      const spot: Spot = wanted
      wanted = null
      await present(spot)
    }
    busy = false
  }

  async function present(spot: Spot) {
    const study = findStudy(spot.open)
    const content = contentFor(spot, layout)
    hand.pick(tray.stamps.find((stamp) => stamp.id === (study?.id ?? COUNTER))!)
    hand.guide(study ? layout.seal.x : layout.aside.x, study ? layout.seal.z : layout.aside.z)
    const loading = Promise.all(content.images.map(({ path }) => loadImage(path))).catch(() => [])
    if (!empty) await slideAway()
    const pictures = await loading
    if (wanted) return
    const seal = sheet.lay(content, pictures)
    await slideIn()
    empty = false
    if (sheet.hasPrints()) {
      if (reducedMotion.matches) sheet.drop(1)
      else await tween(0.75, sheet.drop)
    }
    if (interrupted()) return
    if (study) await sealSheet(seal, (spot.sheet ?? 1) === 1 ? 1.1 : 0.9)
    else if (spot.open === 'experience') await stampYears()
    else {
      if (spot.open !== 'contact') await stampName()
      if (!interrupted() && hand.isGuided()) hand.guide(layout.target.x, layout.target.z)
    }
  }

  async function sealSheet({ x, z }: { x: number; z: number }, strength: number) {
    if (hand.isGuided()) hand.guide(x, z)
    if (!reducedMotion.matches) await wait(0.25)
    if (interrupted()) return
    hand.jumpTo(x, z, 0.16)
    await hand.slam(strength, false)
    if (!interrupted() && hand.isGuided()) hand.guide(layout.aside.x, layout.aside.z)
  }

  async function stampYears() {
    const rows = experienceRows(layout)
    const { group } = yearStamp
    for (const [i, { x, z }] of rows.entries()) {
      if (interrupted()) break
      yearStamp.die = yearDies[i]
      const rotation = (Math.random() - 0.5) * 0.08
      if (!reducedMotion.matches) {
        group.visible = true
        group.rotation.y = rotation
        await tween(0.2, (t) => group.position.set(x + (1 - t) * 1.2, 0.02 + 5 * (1 - easeIn(t)), z - (1 - t) * 1.4))
      }
      print(yearStamp, x, z, 0.95, rotation)
      impact(yearStamp, x, z, 1.1)
      if (reducedMotion.matches) continue
      await wait(0.09)
      playPeel()
      await tween(0.16, (t) => group.position.set(x + t * 0.8, 0.02 + easeInOut(t) * 5, z + t * 0.6))
    }
    group.visible = false
  }

  async function stampName() {
    const { x, z, width } = layout.name
    if (reducedMotion.matches) {
      print(nameStamp, x, z, 1.05, 0)
      return
    }
    const { group, body } = nameStamp
    group.visible = true
    await tween(0.45, (t) => {
      group.position.set(x, 0.02 + 11 * (1 - easeIn(t)), z - 1.6 * (1 - t))
      body.rotation.x = -0.2 * (1 - t)
    })
    print(nameStamp, x, z, 1.02, 0)
    impact(nameStamp, x, z, 2.4)
    await tween(0.16, (t) => {
      const squash = Math.sin(t * Math.PI) * 0.05
      body.scale.set(1 + squash * 0.3, 1 - squash, 1 + squash * 0.3)
    })
    await wait(0.12)
    playPeel()
    await tween(0.7, (t) => {
      const e = easeInOut(t)
      body.rotation.x = -0.62 * Math.sin(Math.min(t * 1.7, 1) * Math.PI * 0.5)
      group.position.set(x + e * width * 0.1, 0.02 + e * 15, z - e * 8)
    })
    group.visible = false
  }

  async function slideAway() {
    playPaper()
    if (reducedMotion.matches) return
    const distance = layout.portrait ? 14 : 23
    await tween(0.3, (t) => {
      const e = easeIn(t)
      sheet.bend(e * 0.9)
      sheet.group.position.set(-e * distance, 0.05, e * 1.5)
      sheet.group.rotation.y = e * 0.16
    })
  }

  async function slideIn() {
    playPaper()
    if (!reducedMotion.matches && !empty) {
      const distance = layout.portrait ? 14 : 23
      await tween(0.46, (t) => {
        const e = 1 - easeOut(t)
        sheet.bend(e * 0.7)
        sheet.group.position.set(e * distance, 0.02, -e * 1.2)
        sheet.group.rotation.y = e * -0.14
      })
    }
    sheet.bend(0)
    sheet.group.position.set(0, 0, 0)
    sheet.group.rotation.y = 0
  }

  function update(delta: number) {
    time.value += delta
    hand.update(delta, time.value)
    tray.update(delta, hand.held)
    ;[...tray.stamps, ...passing].forEach(({ group, body, radius }, i) => {
      const raised = i < tray.stamps.length ? 0 : 0.4
      const y = group.visible && root.position.y > -0.5 ? group.position.y + Math.abs(body.rotation.x) * 0.5 + raised : 99
      occluders.value[i].set(group.position.x, y, group.position.z, radius * 0.86)
    })
    shake *= Math.exp(-delta * 9)
  }

  return {
    root,
    layout,
    hand,
    open,
    update,
    stamps: tray.stamps,
    nudge: (id: string) => tray.nudge(id, hand.held),
    save: sheet.save,
    leave: () => {
      away = true
    },
    get shake() {
      return shake
    },
    get count() {
      return count
    },
  }
}

export type Desk = ReturnType<typeof createDesk>
