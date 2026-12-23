import * as THREE from 'three'

const lathe = grainTexture((ctx, size) => {
  for (let y = 0; y < size; y++) {
    const v = 128 + (Math.random() - 0.5) * 60 + Math.sin(y * 0.9) * 22
    ctx.fillStyle = `rgb(${v},${v},${v})`
    ctx.fillRect(0, y, size, 1)
  }
}, false)

const wood = grainTexture((ctx, size) => {
  ctx.fillStyle = '#c98b4d'
  ctx.fillRect(0, 0, size, size)
  for (let i = 0; i < 260; i++) {
    const y = Math.random() * size
    ctx.strokeStyle = `rgba(${Math.random() > 0.5 ? '92,48,16' : '236,184,120'},${0.08 + Math.random() * 0.2})`
    ctx.lineWidth = 0.6 + Math.random() * 2.4
    ctx.beginPath()
    for (let x = 0; x <= size; x += 16) ctx.lineTo(x, y + Math.sin(x * 0.012 + i) * 5)
    ctx.stroke()
  }
}, true)

export const lacquerMaterial = new THREE.MeshPhysicalMaterial({
  vertexColors: true,
  roughness: 0.42,
  clearcoat: 1,
  clearcoatRoughness: 0.09,
  bumpMap: lathe,
  bumpScale: 0.35,
})
export const woodMaterial = new THREE.MeshPhysicalMaterial({ map: wood, vertexColors: true, roughness: 0.5, clearcoat: 0.5, clearcoatRoughness: 0.3 })
export const blockMaterial = new THREE.MeshPhysicalMaterial({ map: wood, roughness: 0.5, clearcoat: 0.5, clearcoatRoughness: 0.3 })
export const foamMaterial = new THREE.MeshStandardMaterial({ color: '#2a2422', roughness: 0.95 })
export const rubberMaterial = new THREE.MeshStandardMaterial({ color: '#b5533e', roughness: 0.7 })

function grainTexture(draw: (ctx: CanvasRenderingContext2D, size: number) => void, color: boolean) {
  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  draw(canvas.getContext('2d')!, size)
  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  texture.anisotropy = 8
  if (color) texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

