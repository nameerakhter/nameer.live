import * as THREE from 'three'

import { cue } from '../../../../-components/sound/cues'
import { type Drawings, Runner } from '../../../../-components/story/figures'
import {
  inkInstances,
  inkMesh,
} from '../../../../-components/story/ink-material'
import { block, matrix } from '../../../../-components/story/kit'
import { clamp, lerp, smooth } from '../../../../-components/story/math'
import type { Look, Moment, Shot } from '../../../../-components/story/types'
import { bench } from '../sound/world'

import { COLOR, type Floor, colour, letter, paint } from './parts'
import { printedSheet } from './sheet'

export const WIDE = 10
export const DEEP = 5.4
const GAP = 3.3
const WIDE_GAP = 5.4
const CLOSED_GAP = 0.36
const FRONT = 1.75
const SIDE = 4.1
const FOV = 22
const RUNNER = 1.05
const VOICES = [8, 7, 5, 4, 3, 2, 0]

export type MachineOptions = {
  paper: string
  screen: string
  layers: readonly { pencil: boolean; aside: boolean }[]
  floors: readonly Floor[]
  reply: boolean
  drawings: Drawings
}

export type Frame = {
  open: number
  step: number
  turn: number
  area: { x: number; y: number; width: number; height: number }
  screen: { width: number; height: number }
  close: boolean
  follow: boolean
}

export type Machine = Shot & {
  frame: Frame
  anchors: THREE.Vector3[]
  boards: THREE.Mesh[]
}

export function drawnLook(paper: string): Look {
  const color = new THREE.Color(paper).getHex()
  return {
    sky: [color, color, color],
    horizon: 0,
    sunColor: color,
    sun: [0, 0, 0],
    shade: 0x9a8bd8,
    ink: COLOR.ink,
    fogColor: color,
    fog: [-2000, 900, 1],
    light: [-0.42, 0.8, 0.5],
  }
}

export function buildMachine(options: MachineOptions): Machine {
  const { layers, floors, drawings } = options
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 400)
  camera.layers.enable(1)

  const top = new THREE.Group()
  const lid = board(COLOR.cream, false)
  top.add(lid, printedSheet(options.screen, WIDE, DEEP))
  const groups = [top]
  const boards = [lid]
  const updates = floors.map((floor, i) => {
    const group = new THREE.Group()
    const props = new THREE.Group()
    const { pencil } = layers[i + 1]
    const plate = board(floor.board ?? COLOR.cream, pencil)
    group.add(plate, props)
    props.position.y = 0.1
    const update = floor.add(props)
    groups.push(group)
    boards.push(plate)
    return { props, update }
  })
  scene.add(...groups)

  const holes = floors.flatMap((_, i) => {
    if (layers[i + 1].aside) return []
    const hole = colour(
      inkMesh(new THREE.CircleGeometry(0.42, 24).rotateX(-Math.PI / 2), {
        color: COLOR.ink,
        flat: true,
      }),
    )
    hole.position.set(entry(i + 1), 0.12, FRONT)
    groups[i].add(hole)
    return [hole]
  })
  const lines = floors.map((_, i) => {
    const mesh = centreLines()
    mesh.visible = !layers[i + 1].aside
    scene.add(mesh)
    return mesh
  })
  const reply = letter(1.5)
  scene.add(reply)
  const runner = new Runner(drawings)
  const figure = new THREE.Scene()
  runner.object.scale.setScalar(RUNNER)
  runner.attach(figure)
  scene.add(colour(figure))

  const last = layers.filter((layer) => !layer.aside).length - 1
  const gapBelow = spacing(layers.length, last)
  const heights = groups.map(() => 0)
  const anchors = groups.map(() => new THREE.Vector3())
  const target = new THREE.Vector3()
  const back = new THREE.Vector3()
  const shadow = { center: new THREE.Vector3(), size: 9 }
  const frame: Frame = {
    open: 0,
    step: 0,
    turn: 0,
    area: { x: 0, y: 0, width: 1, height: 1 },
    screen: { width: 1, height: 1 },
    close: false,
    follow: false,
  }
  let landed = 0
  let sent = false

  function walk(m: Moment) {
    const { open } = frame
    const step = clamp(frame.step, 0, last)
    const floor = Math.min(last, Math.ceil(step))
    const part = floor ? step - floor + 1 : 0
    const fall = smooth(0, 0.24, part)
    const walked = clamp((part - 0.3) / 0.6)
    const direction = floor % 2 ? 1 : -1
    const from = floor ? entry(floor) : -SIDE
    const x = lerp(from, from + direction * SIDE * 2, floor ? walked : 0)
    const base = heights[floor] + 0.1
    const y = floor ? lerp(heights[floor - 1], base, fall ** 1.6) : lidHeight()
    const falling = floor > 0 && fall < 1
    const done = floor === last && walked >= 1
    figure.visible = open > 0.75
    runner.wind.set(-0.7 * direction, falling ? 1.6 : 0.12, 0.2)
    runner.pose = done ? 'give' : 'auto'
    const heading = direction > 0 ? 0 : Math.PI
    if (falling) runner.treadmill(x, y, FRONT, heading, m, 0.9)
    else runner.place(x, y, FRONT, heading, m)
    if (!falling && floor !== landed) {
      if (floor > landed) {
        bench.cue('land')
        bench.note(VOICES[floor % VOICES.length], 0.8)
      }
      landed = floor
    }
    const rise = smooth(0, 1, frame.step - last)
    reply.visible = options.reply && rise > 0.01 && rise < 0.99 && open > 0.4
    if (reply.visible !== sent) {
      sent = reply.visible
      if (sent) cue('letter')
    }
    const side = entry(last) + (last % 2 ? 1 : -1) * SIDE * 2
    reply.position.set(
      side * 1.12,
      lerp(heights[last] + 1.4, heights[0] + 0.9, rise),
      FRONT + 0.7,
    )
    reply.rotation.set(-0.3, 0.45 + Math.sin(m.time * 3) * 0.25, 0.1)
    updates.forEach(({ update }, i) => {
      const reached =
        i + 1 < floor
          ? 1
          : i + 1 === floor
            ? walked
            : layers[i + 1].aside
              ? smooth(last + 0.1, last + 0.8, frame.step)
              : 0
      if (open > 0.3) update?.(reached, m)
    })
  }

  const lidHeight = () => heights[0] + 0.12 - FRONT * Math.sin(top.rotation.x)

  function look(m: Moment) {
    const { open, area, screen } = frame
    const bottom = heights[heights.length - 1]
    const wide = lerp(frame.step > last ? 11.2 : 13.4, 12.6, open)
    const tall = lerp(7.4, frame.follow ? 9.5 : -bottom * 0.86 + 7.6, open)
    const units = Math.max(
      tall / (area.height / screen.height),
      ((wide / (area.width / screen.width)) * screen.height) / screen.width,
    )
    const distance = units / 2 / Math.tan((FOV * Math.PI) / 360)
    const end = frame.step > last + 0.5 ? 1 : 0
    const elevation = lerp(end ? 1.32 : 0.92, 0.5, open) + m.pointer.y * -0.05
    const azimuth =
      lerp(end ? 0 : 0.34, 0.6, open) + frame.turn + m.pointer.x * 0.07
    const step = clamp(frame.step, 0, last)
    const low = Math.floor(step)
    const focus = lerp(
      heights[low],
      heights[Math.min(last, low + 1)],
      smooth(0, 0.4, step - low),
    )
    target.set(0, bottom / 2 + 0.5 * open, 0)
    if (frame.follow)
      target.y = lerp(
        target.y,
        frame.step > last ? heights[heights.length - 1] + 1.6 : focus + 0.2,
        open,
      )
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
    shadow.center.set(0, frame.follow ? target.y : bottom / 2, 0)
    shadow.size = Math.max(7, -bottom * 0.62 + 4)
    const right = Math.cos(azimuth) >= 0 ? 1 : -1
    groups.forEach((group, i) => {
      anchors[i].set(
        (right * WIDE) / 2 + 0.1,
        group.position.y,
        Math.sin(azimuth) > 0 ? -DEEP / 2 : DEEP / 2,
      )
    })
  }

  return {
    scene,
    camera,
    look: drawnLook(options.paper),
    shadow,
    frame,
    anchors,
    boards,
    update(m) {
      const { open } = frame
      groups.forEach((group, i) => {
        const e = smooth(i * 0.09, 0.62 + i * 0.09, open)
        const before = i ? heights[i - 1] : 0
        const gap = lerp(CLOSED_GAP, i ? gapBelow(i - 1, frame.step) : 0, e)
        heights[i] = i ? before - gap : 0
        group.position.y = heights[i]
        const props = updates[i - 1]?.props
        if (!props) return
        props.visible = open > 0.18
        props.scale.y = Math.max(
          0.01,
          smooth(0.35, 0.95, e) * Math.min(1, (gap - 0.3) / 3.2),
        )
        const line = lines[i - 1]
        line.position.y = heights[i]
        line.scale.y = before - heights[i]
        line.visible = open > 0.3 && !layers[i].aside
      })
      top.rotation.x = 0.16 * open
      holes.forEach((hole) => (hole.visible = open > 0.3))
      walk(m)
      look(m)
    },
  }
}

function spacing(count: number, last: number) {
  const total = GAP * (count - 1) * (count > 4 ? 0.88 : 1) + 0.6
  const narrow = (total - WIDE_GAP) / Math.max(1, count - 2)
  return (above: number, step: number) => {
    let at = 0
    for (let k = 1; k < last; k++) at += smooth(k - 0.1, k + 0.18, step)
    if (count - 1 > last) at += smooth(last + 0.08, last + 0.4, step)
    return lerp(narrow, WIDE_GAP, clamp(1 - Math.abs(above - at)))
  }
}

function entry(floor: number) {
  return floor % 2 ? -SIDE : SIDE
}

function board(color: number, pencil: boolean) {
  const mesh = paint(
    inkMesh(block([WIDE + 0.5, 0.2, DEEP + 0.5], [0, 0, 0]), {
      color,
      hatch: 0,
    }),
    pencil,
  )
  mesh.layers.set(1)
  return mesh
}

function centreLines() {
  const dashes = [-1, 1].flatMap((x) =>
    [-1, 1].flatMap((z) =>
      Array.from({ length: 7 }, (_, i) =>
        matrix(
          [(x * WIDE) / 2, (i + 0.5) / 7, (z * DEEP) / 2],
          [0.02, i % 2 ? 0.03 : 0.1, 0.02],
        ),
      ),
    ),
  )
  const mesh = colour(
    inkInstances(block([1, 1, 1], [0, 0, 0]), dashes, {
      color: COLOR.ink,
      flat: true,
      whole: true,
    }),
  )
  mesh.layers.set(1)
  return mesh
}
