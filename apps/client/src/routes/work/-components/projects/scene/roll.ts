import * as THREE from 'three'

import { clamp } from '../../../../-components/story/math'
import { fit, wideRect } from '../fit'
import type { Frame } from '../reels'
import type { Show } from '../shows'

const LONG_SIDE = 1500

export type Slide = { show: Show; frame: Frame }

export class Roll {
  readonly texture: THREE.CanvasTexture
  private readonly canvas = document.createElement('canvas')
  private readonly c = this.canvas.getContext('2d')!
  private readonly images = new Map<string, HTMLImageElement>()
  private width = 1000
  private height = 595

  constructor() {
    this.texture = new THREE.CanvasTexture(this.canvas)
    this.texture.generateMipmaps = false
    this.texture.minFilter = THREE.LinearFilter
    this.resize(this.width, this.height)
  }

  resize(width: number, height: number) {
    this.width = width
    this.height = height
    const scale = LONG_SIDE / Math.max(width, height)
    this.canvas.width = Math.round(width * scale)
    this.canvas.height = Math.round(height * scale)
    this.texture.dispose()
  }

  ready(src: string) {
    const known = this.images.get(src)
    if (known) return known.complete
    const image = new Image()
    image.src = src
    this.images.set(src, image)
    return false
  }

  draw(slide: Slide, colour: number, from?: Slide, moved = 1) {
    const { c, canvas } = this
    const scale = canvas.width / this.width
    c.setTransform(scale, 0, 0, scale, 0, 0)
    const shift = Math.round((1 - moved) * this.width)
    if (from && moved < 1) this.paint(from, 1, shift - this.width)
    this.paint(slide, colour, shift)
    this.texture.needsUpdate = true
  }

  private paint({ show, frame }: Slide, colour: number, x: number) {
    const { c, width, height } = this
    c.save()
    c.translate(x, 0)
    c.beginPath()
    c.rect(0, 0, width, height)
    c.clip()
    c.fillStyle = show.paper
    c.fillRect(0, 0, width, height)
    const box = fit(frame, width, height)
    if (colour < 1) this.stamp(show, box)
    if (colour > 0) {
      c.beginPath()
      const reach = Math.hypot(width, height) * 0.55 * clamp(colour)
      c.arc(width / 2, height / 2, reach, 0, Math.PI * 2)
      if (colour < 1) c.clip()
      c.fillStyle = show.paper
      c.fillRect(0, 0, width, height)
      this.image(frame.src, box.left, box.top, box.width, box.height)
    }
    c.restore()
  }

  private stamp(show: Show, box: ReturnType<typeof fit>) {
    const [x, y, w, h] = wideRect(show.frames[0])
    this.image(
      show.print.src,
      box.left + x * box.width,
      box.top + y * box.height,
      w * box.width,
      h * box.height,
    )
  }

  private image(src: string, x: number, y: number, w: number, h: number) {
    const image = this.images.get(src)
    if (image?.complete && image.naturalWidth)
      this.c.drawImage(image, x, y, w, h)
  }
}
