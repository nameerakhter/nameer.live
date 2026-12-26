import * as THREE from 'three'

import { clamp, lerp } from './math'

/** The part of the screen that no header, caption or panel covers, in pixels. */
export type Free = { top: number; bottom: number }

/** The free area with the caption at rest, and with the panel up. */
export type Room = {
  top: number
  rest: number
  raised: number
  floor: number
}

type Frame = {
  width: number
  height: number
  free: Free
  zoom: number
  centre: number
}

const MARGIN = 12
const EDGE = 20
const RUNNER = new THREE.Vector3(0.45, 1.95, 0.3)

/** Reads where the header ends and where the papers of a section begin. */
export function roomIn(section: HTMLElement): Room {
  const header = document.querySelector('header')
  const caption = section.querySelector<HTMLElement>('[data-caption]')
  const panel = section.querySelector<HTMLElement>('[data-panel]')
  const floor = caption?.offsetParent?.clientHeight ?? window.innerHeight
  const letter = section.dataset.shot === 'home'
  const rest = caption?.offsetTop ?? floor
  return {
    top: header?.getBoundingClientRect().bottom ?? 0,
    rest: letter ? floor : rest,
    raised: panel?.offsetTop ?? rest,
    floor,
  }
}

export function freeAt(room: Room, shown: number, gone: number): Free {
  const { top, rest, raised, floor } = room
  return { top, bottom: lerp(lerp(rest, floor, gone), raised, shown) }
}

/** Moves and zooms the picture so that its centre lands on `centre` and its
 * subject stays whole inside the free area. */
export function fit(
  camera: THREE.PerspectiveCamera,
  subject: THREE.Box3 | undefined,
  { width, height, free, zoom, centre }: Frame,
) {
  let x = 0
  let y = height / 2 - centre
  if (subject && !subject.isEmpty()) {
    const box = onScreen(camera, subject, width, height)
    const top = free.top + MARGIN
    const bottom = Math.max(top + 1, free.bottom - MARGIN)
    zoom = Math.min(
      zoom,
      (bottom - top) / (box.max.y - box.min.y),
      (width - EDGE * 2) / (box.max.x - box.min.x),
    )
    y = clamp(
      y,
      height / 2 + box.max.y * zoom - bottom,
      height / 2 + box.min.y * zoom - top,
    )
    x = clamp(
      x,
      box.max.x * zoom + EDGE - width / 2,
      box.min.x * zoom - EDGE + width / 2,
    )
  }
  camera.zoom = zoom
  camera.setViewOffset(width, height, x, y, width, height)
}

/** Sets `box` to the space a runner takes. Add more with `expandByPoint`. */
export function around(box: THREE.Box3, runner: THREE.Object3D) {
  const { position, scale } = runner
  box.min.set(-RUNNER.x, 0, -RUNNER.z).multiplyScalar(scale.x).add(position)
  box.max.copy(RUNNER).multiplyScalar(scale.x).add(position)
  return box
}

const corner = new THREE.Vector3()
const bounds = new THREE.Box2()

/** The box in pixels from the centre of an unzoomed picture. */
function onScreen(
  camera: THREE.PerspectiveCamera,
  { min, max }: THREE.Box3,
  width: number,
  height: number,
) {
  camera.zoom = 1
  camera.clearViewOffset()
  camera.updateMatrixWorld()
  bounds.makeEmpty()
  for (let i = 0; i < 8; i++) {
    corner
      .set(i & 1 ? max.x : min.x, i & 2 ? max.y : min.y, i & 4 ? max.z : min.z)
      .project(camera)
    const x = (corner.x * width) / 2
    const y = (-corner.y * height) / 2
    bounds.min.set(Math.min(bounds.min.x, x), Math.min(bounds.min.y, y))
    bounds.max.set(Math.max(bounds.max.x, x), Math.max(bounds.max.y, y))
  }
  return bounds
}
