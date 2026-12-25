import * as THREE from 'three'

import { type Drawings, Runner } from '../../../../-components/story/figures'
import { inkMesh } from '../../../../-components/story/ink-material'
import { block } from '../../../../-components/story/kit'
import { lerp } from '../../../../-components/story/math'
import type { Shot } from '../../../../-components/story/types'

import { type Frame, drawnLook } from './machine'
import { COLOR, colour } from './parts'
import { printedSheet } from './sheet'

const COLUMNS = 3
const WIDE = 4.6
const DEEP = 2.5
const PITCH = [5.15, 3.2] as const
const SLABS = [COLOR.violet, COLOR.lamp, COLOR.teal, COLOR.orange, COLOR.pink]

export type Shelf = Shot & {
  frame: Frame
  lids: THREE.Mesh[]
  lit: number
}

export function buildShelf(
  paper: string,
  screens: readonly string[],
  drawings: Drawings,
): Shelf {
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(20, 1, 1, 400)
  camera.layers.enable(1)
  const rows = Math.ceil(screens.length / COLUMNS)
  const lids: THREE.Mesh[] = []
  const stacks = screens.map((screen, i) => {
    const group = new THREE.Group()
    const parts = [0, 1, 2].map((k) => {
      const slab = colour(
        inkMesh(block([WIDE + 0.24, 0.2, DEEP + 0.24], [0, 0, 0]), {
          color: k === 2 ? COLOR.cream : SLABS[(i * 2 + k) % SLABS.length],
          hatch: 0,
        }),
      )
      group.add(slab)
      return slab
    })
    const sheet = printedSheet(screen, WIDE, DEEP)
    parts[2].add(sheet)
    lids.push(parts[2])
    group.position.set(
      ((i % COLUMNS) - (COLUMNS - 1) / 2) * PITCH[0],
      0,
      (Math.floor(i / COLUMNS) - (rows - 1) / 2) * PITCH[1],
    )
    scene.add(group)
    return { parts, lift: 0 }
  })
  const runner = new Runner(drawings)
  runner.object.scale.setScalar(1.45)
  runner.attach(scene)
  const target = new THREE.Vector3()
  const back = new THREE.Vector3()
  const frame: Frame = {
    open: 0,
    step: 0,
    turn: 0,
    area: { x: 0, y: 0, width: 1, height: 1 },
    screen: { width: 1, height: 1 },
    close: false,
    follow: false,
  }
  const stand = { x: 0, z: 0 }

  const shelf: Shelf = {
    scene,
    camera,
    look: { ...drawnLook(paper), line: 0.68 },
    shadow: { center: new THREE.Vector3(), size: 11 },
    frame,
    lids,
    lit: -1,
    update(m) {
      const idle = Math.floor(m.time / 2.6) % screens.length
      const chosen = shelf.lit < 0 ? idle : shelf.lit
      stacks.forEach((stack, i) => {
        const wanted = i === chosen ? 1 : 0
        stack.lift = lerp(stack.lift, wanted, 1 - Math.exp(-m.delta * 7))
        stack.parts.forEach((part, k) => {
          part.position.y = 0.12 + k * lerp(0.22, 0.72, stack.lift)
          part.rotation.x = k === 2 ? stack.lift * 0.14 : 0
        })
      })
      const column = chosen % COLUMNS
      const row = Math.floor(chosen / COLUMNS)
      const goal = {
        x: (column - 1) * PITCH[0] - WIDE * 0.32,
        z: (row - (rows - 1) / 2) * PITCH[1] + DEEP / 2 + 0.6,
      }
      const pace = 1 - Math.exp(-m.delta * 3.2)
      stand.x = lerp(stand.x, goal.x, pace)
      stand.z = lerp(stand.z, goal.z, pace)
      runner.place(stand.x, 0, stand.z, 0, m)
      const { area, screen } = frame
      const units = Math.max(
        13.5 / (area.height / screen.height),
        ((18 / (area.width / screen.width)) * screen.height) / screen.width,
      )
      const distance = units / 2 / Math.tan((20 * Math.PI) / 360)
      const elevation = 0.95 + m.pointer.y * -0.04
      const azimuth = 0.34 + frame.turn + m.pointer.x * 0.05
      target.set(0.3, 0.6, 0)
      back.set(
        Math.sin(azimuth) * Math.cos(elevation),
        Math.sin(elevation),
        Math.cos(azimuth) * Math.cos(elevation),
      )
      camera.position.copy(target).addScaledVector(back, distance)
      camera.lookAt(target)
      camera.setViewOffset(
        screen.width,
        screen.height,
        screen.width / 2 - (area.x + area.width / 2),
        screen.height / 2 - (area.y + area.height / 2),
        screen.width,
        screen.height,
      )
      camera.updateMatrixWorld()
    },
  }
  return shelf
}
