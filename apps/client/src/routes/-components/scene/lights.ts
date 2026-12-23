import * as THREE from 'three'

export function createWindowLight() {
  const size = 1024
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#a89f94'
  ctx.fillRect(0, 0, size, size)
  ctx.translate(size * 0.47, size * 0.53)
  ctx.rotate(0.5)
  ctx.beginPath()
  ctx.moveTo(-250, 430)
  ctx.lineTo(-250, -150)
  ctx.quadraticCurveTo(-240, -330, 0, -430)
  ctx.quadraticCurveTo(240, -330, 250, -150)
  ctx.lineTo(250, 430)
  ctx.clip()
  ctx.fillStyle = '#fffaf0'
  const step = 62
  for (let row = -9; row < 9; row++) {
    for (let col = -6; col < 6; col++) {
      const x = (col + (row % 2 ? 0.5 : 0)) * step
      const y = row * step * 0.866
      ctx.beginPath()
      for (let i = 0; i < 12; i++) {
        const r = i % 2 ? 19 : 31
        const a = (i / 12) * Math.PI * 2 + Math.PI / 6
        ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r)
      }
      ctx.fill()
    }
  }
  const small = document.createElement('canvas')
  small.width = small.height = 300
  const sctx = small.getContext('2d')!
  sctx.imageSmoothingQuality = 'high'
  sctx.drawImage(canvas, 0, 0, 300, 300)
  const texture = new THREE.CanvasTexture(small)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

export function createEnvironment(renderer: THREE.WebGLRenderer) {
  const room = new THREE.Scene()
  room.background = new THREE.Color(0.2, 0.17, 0.16)
  const add = (color: number, power: number, w: number, h: number, position: [number, number, number]) => {
    const light = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }),
    )
    light.position.set(...position)
    light.lookAt(0, 0, 0)
    room.add(light)
  }
  for (const x of [-7.4, -4.6, -1.8]) add(0xfff1dc, 15, 2.4, 5.5, [x, 6.5, -7])
  add(0xffffff, 1.7, 12, 9, [0, 11, 2])
  add(0xffd9b8, 2.4, 3, 7, [10, 4, 3])
  add(0xbfd4ff, 1.4, 3.5, 5, [-10, 3, 5])
  const generator = new THREE.PMREMGenerator(renderer)
  const map = generator.fromScene(room, 0.018).texture
  generator.dispose()
  return map
}

