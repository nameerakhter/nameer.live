import * as THREE from 'three'

import { applyContactShade } from './contact-shade'
import { applyInk, type Ink } from './ink'
import type { Layout, Place } from './layouts'
import { PRINTED, TEXT } from './lettering'

const BORDER = 0.13

export type Print = {
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshPhysicalMaterial>
  shadow: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>
  rest: { x: number; y: number; z: number; turn: number }
  delay: number
}

type PrintOptions = {
  image: HTMLImageElement
  label: string
  place: Place
  index: number
  top: boolean
  ink: Ink
  layout: Layout
  time: { value: number }
}

export function createPrint({ image, label, place, index, top, ink, layout, time }: PrintOptions): Print {
  const foot = layout.portrait ? 0.46 : 0.4
  const { width } = place
  const height = ((width - BORDER * 2) * image.height) / image.width + BORDER + foot
  const texture = drawPrint(image, label, width, height, foot)
  const geometry = new THREE.PlaneGeometry(width, height, 20, 12).rotateX(-Math.PI / 2)
  const position = geometry.attributes.position
  for (let i = 0; i < position.count; i++) {
    const u = (position.getX(i) / width) * 2
    const v = (position.getZ(i) / height) * 2
    position.setY(i, top ? 0.05 * u * u + 0.1 * Math.pow(Math.max(u * v, 0), 3) : 0.015 * u * u)
  }
  geometry.computeVertexNormals()

  const cos = Math.cos(place.turn)
  const sin = Math.sin(place.turn)
  const toSheet = new THREE.Matrix3().set(
    cos / layout.width, sin / layout.width, place.x / layout.width + 0.5,
    sin / layout.height, -cos / layout.height, 0.5 - place.z / layout.height,
    0, 0, 1,
  )
  const material = new THREE.MeshPhysicalMaterial({
    map: texture,
    color: '#c3c6cd',
    roughness: 0.75,
    clearcoat: 0.06,
    clearcoatRoughness: 0.4,
    envMapIntensity: 0.55,
    side: THREE.DoubleSide,
  })
  applyInk(material, ink, time, '(uToSheet * vec3(vLocal.xz, 1.0)).xy', { uToSheet: { value: toSheet } })
  deepenTone(material)
  applyContactShade(material)
  const mesh = new THREE.Mesh(geometry, material)
  const shadow = createSoftShadow(width, height)
  mesh.add(shadow)
  mesh.castShadow = true
  mesh.receiveShadow = true
  return { mesh, shadow, rest: { x: place.x, y: 0.055 + index * 0.05, z: place.z, turn: place.turn }, delay: index * 0.16 }
}

export function disposePrint({ mesh, shadow }: Print) {
  for (const part of [mesh, shadow]) {
    part.geometry.dispose()
    part.material.map?.dispose()
    part.material.dispose()
  }
}

export function dropPrints(prints: Print[], progress: number) {
  for (const { mesh, rest, delay } of prints) {
    const t = THREE.MathUtils.clamp((progress - delay) / (1 - delay), 0, 1)
    const fall = 1 - Math.pow(1 - t, 3)
    const sway = Math.sin(t * 7) * (1 - t)
    mesh.visible = t > 0
    mesh.position.set(rest.x + (1 - fall) * 3.4 + sway * 0.3, rest.y + (1 - fall) * 9, rest.z - (1 - fall) * 2)
    mesh.rotation.set(sway * 0.35, rest.turn + (1 - fall) * 0.9, (1 - fall) * -0.5 + sway * 0.25)
  }
}

export function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error(`Could not load ${src}`))
    image.src = src
  })
}

function drawPrint(image: HTMLImageElement, label: string, width: number, height: number, foot: number) {
  const canvas = document.createElement('canvas')
  const scale = 1600 / Math.max(width, height)
  canvas.width = width * scale
  canvas.height = height * scale
  const ctx = canvas.getContext('2d')!
  ctx.scale(scale, scale)
  ctx.fillStyle = '#fbfaf4'
  ctx.fillRect(0, 0, width, height)
  ctx.drawImage(image, BORDER, BORDER, width - BORDER * 2, height - BORDER - foot)
  ctx.translate(BORDER + 0.02, height - foot * 0.3)
  ctx.scale(foot * 0.0068, foot * 0.0076)
  ctx.font = `600 100px ${TEXT}`
  ctx.fillStyle = PRINTED
  ctx.fillText(label, 0, 0, (width - BORDER * 2) / (foot * 0.0068))
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

function createSoftShadow(width: number, height: number) {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')!
  ctx.shadowColor = '#000'
  ctx.shadowBlur = 22
  ctx.shadowOffsetX = 512
  ctx.fillRect(-484, 28, 200, 200)
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(width * 1.28, height * 1.28).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(canvas), color: '#2a1408', transparent: true, opacity: 0.5, depthWrite: false }),
  )
  shadow.position.set(0.06, -0.012, 0.07)
  return shadow
}

function deepenTone(material: THREE.MeshPhysicalMaterial) {
  const previous = material.onBeforeCompile
  material.onBeforeCompile = (shader, renderer) => {
    previous.call(material, shader, renderer)
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <map_fragment>',
      `#include <map_fragment>
      diffuseColor.rgb *= 1.0 - 0.3 * smoothstep(0.35, 0.95, dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1)));`,
    )
  }
}
