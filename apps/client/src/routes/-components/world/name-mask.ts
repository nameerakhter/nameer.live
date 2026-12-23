import * as THREE from 'three'

export function createNameMask() {
  const canvas = document.createElement('canvas')
  const texture = new THREE.CanvasTexture(canvas)
  texture.anisotropy = 8
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('2D canvas is not available')

  const draw = (aspect: number) => {
    canvas.width = aspect > 1 ? 2560 : 1080
    canvas.height = Math.round(canvas.width / aspect)
    const { width: w, height: h } = canvas
    ctx.fillStyle = '#000'
    ctx.fillRect(0, 0, w, h)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'alphabetic'
    ctx.fillStyle = '#fff'
    const width = aspect > 1 ? 0.63 : 0.9
    ctx.font = '100px "Rozha One"'
    const size = (100 * w * width) / ctx.measureText('NAMEER').width
    ctx.font = `${size}px "Rozha One"`
    const middle = h * (aspect > 1 ? 0.515 : 0.46)
    ctx.fillText('NAMEER', w * (aspect > 1 ? 0.545 : 0.5), middle + size * 0.34)
    texture.dispose()
    texture.needsUpdate = true
  }
  return { texture, draw }
}
