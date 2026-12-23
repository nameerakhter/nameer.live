import * as THREE from 'three'

import { applyContactShade } from './contact-shade'
import type { Content } from './content'
import { applyInk, createInk } from './ink'
import { renderKeepsake } from './keepsake'
import type { Layout } from './layouts'
import { createPrint, disposePrint, dropPrints, type Print } from './prints'
import { drawStock } from './stock'

export function createSheet(renderer: THREE.WebGLRenderer, layout: Layout, time: { value: number }) {
  const { width, height, pixels } = layout
  const ink = createInk(renderer, width, height, pixels)
  const canvas = document.createElement('canvas')
  const scale = pixels / Math.max(width, height)
  canvas.width = width * scale
  canvas.height = height * scale
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8

  const material = new THREE.MeshStandardMaterial({ map: texture, roughness: 0.86, side: THREE.DoubleSide, shadowSide: THREE.BackSide })
  applyInk(material, ink, time, 'vSheetUv')
  applyContactShade(material)
  const geometry = new THREE.PlaneGeometry(width, height, 64, 44).rotateX(-Math.PI / 2)
  const flat = geometry.attributes.position.array.slice()
  const mesh = new THREE.Mesh(geometry, material)
  mesh.castShadow = true
  mesh.receiveShadow = true
  const group = new THREE.Group()
  group.add(mesh)
  let prints: Print[] = []
  bend(0)

  function bend(amount: number) {
    const position = geometry.attributes.position
    for (let i = 0; i < position.count; i++) {
      const x = flat[i * 3]
      const z = flat[i * 3 + 2]
      const corner = Math.pow(Math.abs(x / width) * 2, 7) * Math.pow(Math.abs(z / height) * 2, 7)
      const rest = 0.025 + corner * (x > 0 && z > 0 ? 0.42 : 0.06) + 0.012 * Math.sin(x * 0.9 + z * 0.5)
      const roll = Math.max(0.5 - x / width, 0)
      position.setY(i, rest + amount * (roll * roll * 3.2 + 0.25))
    }
    position.needsUpdate = true
    geometry.computeVertexNormals()
    for (const { mesh: print, rest } of prints) {
      const roll = Math.max(0.5 - rest.x / width, 0)
      print.position.y = rest.y + amount * (roll * roll * 3.2 + 0.25)
      print.rotation.z = -Math.atan((amount * roll * 6.4) / width)
    }
  }

  function lay({ paper, draw, images, arrange }: Content, pictures: HTMLImageElement[]) {
    for (const print of prints) {
      group.remove(print.mesh)
      disposePrint(print)
    }
    ink.clear()
    const ctx = canvas.getContext('2d')!
    ctx.setTransform(scale, 0, 0, scale, canvas.width / 2, canvas.height / 2)
    drawStock(ctx, layout, paper)
    const aspects = pictures.map((picture) => picture.width / picture.height)
    draw(ctx, aspects)
    texture.needsUpdate = true
    const { places, seal } = arrange(aspects)
    prints = pictures.map((image, index) =>
      createPrint({ image, label: images[index].label, place: places[index], index, top: index === pictures.length - 1, ink, layout, time }),
    )
    for (const print of prints) group.add(print.mesh)
    dropPrints(prints, 0)
    return seal
  }

  function save() {
    const link = document.createElement('a')
    link.download = 'one-crore-by-hand.png'
    link.href = renderKeepsake(renderer, texture, ink.target.texture, Math.floor(canvas.width / 2), Math.floor(canvas.height / 2))
    link.click()
  }

  return { group, ink, bend, lay, save, drop: (progress: number) => dropPrints(prints, progress), hasPrints: () => prints.length > 0 }
}
