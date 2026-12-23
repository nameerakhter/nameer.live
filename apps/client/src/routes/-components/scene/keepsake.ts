import * as THREE from 'three'

export function renderKeepsake(renderer: THREE.WebGLRenderer, paper: THREE.Texture, ink: THREE.Texture, width: number, height: number) {
  const target = new THREE.WebGLRenderTarget(width, height)
  const material = new THREE.ShaderMaterial({
    uniforms: { uPaper: { value: paper }, uInk: { value: ink } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy * 2.0, 0.0, 1.0); }',
    fragmentShader: `varying vec2 vUv; uniform sampler2D uPaper, uInk;
      void main() { gl_FragColor = vec4(pow(texture2D(uPaper, vUv).rgb * texture2D(uInk, vUv).rgb, vec3(1.0 / 2.2)), 1.0); }`,
  })
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material)
  quad.frustumCulled = false
  const scene = new THREE.Scene()
  scene.add(quad)
  renderer.setRenderTarget(target)
  renderer.render(scene, new THREE.Camera())
  const pixels = new Uint8Array(width * height * 4)
  renderer.readRenderTargetPixels(target, 0, 0, width, height, pixels)
  renderer.setRenderTarget(null)
  target.dispose()
  material.dispose()
  quad.geometry.dispose()

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!
  const image = ctx.createImageData(width, height)
  for (let row = 0; row < height; row++) {
    image.data.set(pixels.subarray((height - 1 - row) * width * 4, (height - row) * width * 4), row * width * 4)
  }
  ctx.putImageData(image, 0, 0)
  return canvas.toDataURL('image/png')
}
