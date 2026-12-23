import * as THREE from 'three'

import type { CaseImage } from '../portfolio-data'

import { PRINTS, type Print } from './prints'
import { createTypeMask } from './type-mask'

export type Spread = {
  texture: THREE.Texture | null
  frame: THREE.Vector4
  seen: number
}

type Place = { image: CaseImage; x: number; y: number; w: number; h: number }

const GAP = 0.03
const PIXELS_WIDE = 2200
const PIXELS_TALL = 1100
const WIDE_AREA = { x: 0.07, y: 0.115, w: 0.86, h: 0.645 }
const TALL_AREA = { x: 0.03, y: 0.105, w: 0.94, h: 0.565 }
const SHORT_AREA = { x: 0.4, y: 0.17, w: 0.57, h: 0.77 }

export function createPrintRoom(
  renderer: THREE.WebGLRenderer,
  aspect: number,
  isShort: boolean,
) {
  const isTall = aspect < 1
  const types = new Map<number, THREE.Texture>()
  const spreads = new Map<number, Spread[]>()
  const area = isShort ? SHORT_AREA : isTall ? TALL_AREA : WIDE_AREA
  let isClosed = false

  function type(index: number) {
    const ready = types.get(index)
    if (ready) return ready
    const mask = createTypeMask(PRINTS[index], aspect)
    renderer.initTexture(mask)
    types.set(index, mask)
    return mask
  }

  function spreadsOf(index: number) {
    const ready = spreads.get(index)
    if (ready) return ready
    const groups = groupImages(PRINTS[index], isTall)
    const list = groups.map(
      (): Spread => ({ texture: null, frame: new THREE.Vector4(), seen: 0 }),
    )
    spreads.set(index, list)
    void fill(list, groups)
    return list
  }

  async function fill(list: Spread[], groups: CaseImage[][]) {
    for (const [i, images] of groups.entries()) {
      if (images.length === 0) {
        list[i].frame.set(9, 9, 1, 1)
        list[i].seen = 1
        continue
      }
      const { places, ratio } = arrange(images, isTall)
      const texture = await compose(places, ratio, isTall).catch(() => null)
      if (!texture) continue
      if (isClosed || !isKept(list)) {
        texture.dispose()
        return
      }
      renderer.initTexture(texture)
      list[i].texture = texture
      list[i].frame.copy(frameFor(ratio, aspect, area))
    }
  }

  function isKept(list: Spread[]) {
    return [...spreads.values()].includes(list)
  }

  function keepAround(near: number) {
    for (const index of [near, near + 1, near - 1]) {
      if (PRINTS[index]) spreadsOf(index)
    }
    for (const [index, list] of spreads) {
      if (Math.abs(index - near) < 3) continue
      list.forEach((spread) => spread.texture?.dispose())
      spreads.delete(index)
    }
  }

  function prepareNextType(near: number) {
    const next = [near, near + 1, near - 1, near + 2].find(
      (index) => PRINTS[index] && !types.has(index),
    )
    if (next !== undefined) type(next)
  }

  function close() {
    isClosed = true
    types.forEach((texture) => texture.dispose())
    spreads.forEach((list) => list.forEach(({ texture }) => texture?.dispose()))
  }

  return { type, spreadsOf, keepAround, prepareNextType, close }
}

export type PrintRoom = ReturnType<typeof createPrintRoom>

function groupImages({ images, spreads }: Print, isTall: boolean) {
  let from = 0
  return (isTall ? spreads.tall : spreads.wide).map((count) => {
    const group = images.slice(from, from + count)
    from += count
    return group
  })
}

function arrange(images: CaseImage[], isTall: boolean) {
  const places: Place[] = []
  const ratios = images.map((image) => image.width / image.height)
  if (isTall && ratios.every((ratio) => ratio > 1)) {
    let y = 0
    images.forEach((image, i) => {
      const h = 1 / ratios[i]
      places.push({ image, x: 0, y, w: 1, h })
      y += h + GAP * 1.5
    })
    return { places, ratio: 1 / (y - GAP * 1.5) }
  }
  let x = 0
  images.forEach((image, i) => {
    places.push({ image, x, y: 0, w: ratios[i], h: 1 })
    x += ratios[i] + GAP
  })
  const ratio = x - GAP
  places.forEach((place) => {
    place.x /= ratio
    place.w /= ratio
    place.h /= ratio
  })
  return { places, ratio }
}

async function compose(places: Place[], ratio: number, isTall: boolean) {
  const bitmaps = await Promise.all(
    places.map(({ image }) => loadBitmap(image)),
  )
  if (bitmaps.length === 1) return pictureTexture(bitmaps[0])

  const canvas = document.createElement('canvas')
  canvas.width = isTall ? PIXELS_TALL : PIXELS_WIDE
  canvas.height = Math.round(canvas.width / ratio)
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('2D canvas is not available')
  ctx.imageSmoothingQuality = 'high'
  places.forEach(({ x, y, w, h }, i) => {
    const s = canvas.width
    ctx.drawImage(bitmaps[i], x * s, y * s, w * s, h * s)
    bitmaps[i].close()
  })
  return pictureTexture(canvas)
}

async function loadBitmap({ path }: CaseImage) {
  const response = await fetch(path)
  if (!response.ok) throw new Error(`Image did not load: ${path}`)
  return createImageBitmap(await response.blob())
}

function pictureTexture(source: ImageBitmap | HTMLCanvasElement) {
  const texture = new THREE.Texture<ImageBitmap | HTMLCanvasElement>(source)
  texture.flipY = false
  texture.anisotropy = 8
  texture.needsUpdate = true
  return texture
}

function frameFor(ratio: number, aspect: number, area: typeof WIDE_AREA) {
  const w = Math.min(area.w, (area.h * ratio) / aspect)
  const h = (w * aspect) / ratio
  return new THREE.Vector4(
    area.x + (area.w - w) / 2,
    area.y + (area.h - h) / 2,
    w,
    h,
  )
}
