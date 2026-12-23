import * as THREE from 'three'

import { buildBirds } from './birds'
import { buildFlames } from './flames'
import { buildStone } from './geometry'
import { buildLamps, FIRST_LAMP } from './layout'
import { createNameMask } from './name-mask'
import { FOG_BLUR_FRAG, FOG_FRAG, SKY_FRAG, SKY_VERT } from './shaders/air'
import { COMMON } from './shaders/common'
import { FLAME_FRAG, FLAME_VERT } from './shaders/flame'
import { DOWN_FRAG, GRADE_FRAG, QUAD_VERT, UP_FRAG } from './shaders/post'
import {
  DEPTH_FRAG,
  DEPTH_VERT,
  HEIGHT_FRAG,
  HEIGHT_VERT,
  STONE_FRAG,
  STONE_VERT,
} from './shaders/stone'
import { RIPPLE_FRAG, WATER_FRAG, WATER_VERT } from './shaders/water'
import { type Assets, createNoise } from './textures'
import type { Shot } from './timeline'

export const POOL = 22
const ROLLERS = 9
const BLOOM_LEVELS = 6

export function createPipeline(
  canvas: HTMLCanvasElement,
  assets: Assets,
  lowPower: boolean,
) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: false,
    powerPreference: 'high-performance',
  })
  renderer.autoClear = false
  renderer.shadowMap.enabled = false

  const shadowSize = lowPower ? 2048 : 4096
  const name = createNameMask()
  const probes = assets.probes
  const shadow = new THREE.WebGLRenderTarget(shadowSize, shadowSize, {
    format: THREE.RedFormat,
    generateMipmaps: false,
  })
  shadow.depthTexture = new THREE.DepthTexture(
    shadowSize,
    shadowSize,
    THREE.UnsignedIntType,
  )
  const height = new THREE.WebGLRenderTarget(2048, 2048, {
    type: THREE.HalfFloatType,
    format: THREE.RedFormat,
  })

  const shared = {
    uTime: { value: 0 },
    uWater: { value: 0 },
    uCrawl: { value: new THREE.Vector2() },
    uQuery: { value: new THREE.Vector4() },
    uRoute: { value: new THREE.Vector2() },
    uRollers: { value: 0 },
    uSignal: { value: 0 },
    uFrame: { value: 0 },
    uSunDir: { value: new THREE.Vector3() },
    uSunColor: { value: new THREE.Vector3() },
    uSkyColor: { value: new THREE.Vector3() },
    uLampColor: { value: new THREE.Vector3(1, 0.42, 0.1).multiplyScalar(1.5) },
    uLightMix: { value: new THREE.Vector4() },
    uProbeSky: { value: probes[0] },
    uProbeMorning: { value: probes[1] },
    uProbeLate: { value: probes[2] },
    uProbeLamps: { value: probes[3] },
    uNoise: { value: createNoise() },
    uShadow: { value: shadow.depthTexture },
    uShadowMat: { value: new THREE.Matrix4() },
    uShadowTexel: { value: 1 / shadowSize },
    uName: { value: name.texture },
    uNameMat: { value: new THREE.Matrix4() },
    uNamePos: { value: new THREE.Vector3() },
    uNameGain: { value: 0 },
    uIgnite: { value: 0 },
    uIgniteFrom: {
      value: new THREE.Vector3(...FIRST_LAMP).add(
        new THREE.Vector3(0, 0.12, 0.05),
      ),
    },
    uMirror: { value: 0 },
    uPixel: { value: 0.001 },
  }
  const shader = (
    vert: string,
    frag: string,
    uniforms: Record<string, THREE.IUniform> = {},
    extra: THREE.ShaderMaterialParameters = {},
  ) =>
    new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      vertexShader: vert,
      fragmentShader: frag,
      uniforms: { ...shared, ...uniforms },
      ...extra,
    })

  const stoneMaterial = shader(COMMON + STONE_VERT, COMMON + STONE_FRAG, {
    uStoneColor: { value: assets.color },
    uStoneNormal: { value: assets.normal },
    uHeight: { value: height.texture },
  })
  const lamps = buildLamps()
  const stone = buildStone(stoneMaterial, lamps)
  const figure = new THREE.Group().add(...stone.figure)

  const sky = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1, 3),
    shader(
      COMMON + SKY_VERT,
      COMMON + SKY_FRAG,
      {
        uZenith: { value: new THREE.Vector3() },
        uHorizon: { value: new THREE.Vector3() },
        uGlow: { value: new THREE.Vector3() },
        uStars: { value: 0 },
      },
      {
        side: THREE.BackSide,
        depthWrite: false,
        depthFunc: THREE.LessEqualDepth,
      },
    ),
  )
  sky.frustumCulled = false
  sky.renderOrder = 1

  const mirror = new THREE.WebGLRenderTarget(4, 4, {
    type: THREE.HalfFloatType,
  })
  const water = new THREE.Mesh(
    new THREE.PlaneGeometry(POOL * 2, POOL * 2).rotateX(-Math.PI / 2),
    shader(
      COMMON + WATER_VERT,
      COMMON + WATER_FRAG,
      {
        uMirrorMat: { value: new THREE.Matrix4() },
        uMirrorTex: { value: mirror.texture },
        uRipple: { value: null },
      },
      {
        transparent: true,
        depthWrite: true,
        premultipliedAlpha: true,
        blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneMinusSrcAlphaFactor,
      },
    ),
  )
  water.renderOrder = 2

  const flames = buildFlames(
    lamps,
    shader(
      COMMON + FLAME_VERT,
      COMMON + FLAME_FRAG,
      {},
      {
        transparent: true,
        depthWrite: false,
        blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneFactor,
      },
    ),
  )
  const birds = buildBirds(shared)
  const world = new THREE.Scene()
  world.matrixWorldAutoUpdate = false
  let people = false

  const quad = new THREE.Mesh(
    new THREE.BufferGeometry().setAttribute(
      'position',
      new THREE.BufferAttribute(
        new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]),
        3,
      ),
    ),
  )
  quad.frustumCulled = false
  const quadScene = new THREE.Scene().add(quad)
  const quadCam = new THREE.Camera()
  const pass = (
    material: THREE.Material,
    target: THREE.WebGLRenderTarget | null,
  ) => {
    quad.material = material
    renderer.setRenderTarget(target)
    renderer.render(quadScene, quadCam)
  }
  const flat = { depthTest: false, depthWrite: false }
  const fogMat = shader(
    QUAD_VERT,
    COMMON + FOG_FRAG,
    {
      uDepth: { value: null },
      uInvViewProj: { value: new THREE.Matrix4() },
      uEye: { value: new THREE.Vector3() },
      uFog: { value: 0.01 },
    },
    flat,
  )
  const blurMat = shader(
    QUAD_VERT,
    FOG_BLUR_FRAG,
    { uTex: { value: null }, uStep: { value: new THREE.Vector2() } },
    flat,
  )
  const downMat = shader(
    QUAD_VERT,
    DOWN_FRAG,
    { uTex: { value: null }, uFirst: { value: 0 } },
    flat,
  )
  const upMat = shader(
    QUAD_VERT,
    UP_FRAG,
    { uTex: { value: null }, uGain: { value: 1 } },
    {
      ...flat,
      transparent: true,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
    },
  )
  const rippleMat = shader(
    QUAD_VERT,
    RIPPLE_FRAG,
    { uPrev: { value: null }, uDrop: { value: new THREE.Vector3() } },
    flat,
  )
  const gradeMat = shader(
    QUAD_VERT,
    GRADE_FRAG,
    {
      uScene: { value: null },
      uFogTex: { value: null },
      uBloom: { value: null },
      uExposure: { value: 1 },
      uBloomGain: { value: 0.16 },
      uFade: { value: 1 },
      uShadowTint: { value: new THREE.Vector3(0.25, 0.55, 0.9) },
    },
    flat,
  )

  const rt = (samples = 0) =>
    new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples })
  const scene = rt(4)
  scene.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType)
  const fogA = rt()
  const fogB = rt()
  const bloom = Array.from({ length: BLOOM_LEVELS }, () => rt())
  const ripples = [0, 1].map(
    () =>
      new THREE.WebGLRenderTarget(512, 512, {
        type: THREE.HalfFloatType,
        wrapS: THREE.ClampToEdgeWrapping,
        wrapT: THREE.ClampToEdgeWrapping,
      }),
  )

  const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 220)
  const mirrorCam = camera.clone()
  const heroCam = camera.clone()
  const sunCam = new THREE.OrthographicCamera(-47, 47, 47, -47, 1, 160)
  const heightMat = shader(HEIGHT_VERT, HEIGHT_FRAG)
  const depthMat = shader(
    DEPTH_VERT,
    DEPTH_FRAG,
    {},
    { side: THREE.DoubleSide },
  )
  const lastSun = new THREE.Vector3()
  let heightReady = false

  function resize(width: number, height: number, dpr: number, hero: Shot) {
    renderer.setPixelRatio(dpr)
    renderer.setSize(width, height, false)
    const w = Math.round(width * dpr)
    const h = Math.round(height * dpr)
    scene.setSize(w, h)
    mirror.setSize(w >> 1, h >> 1)
    fogA.setSize(w >> 1, h >> 1)
    fogB.setSize(w >> 1, h >> 1)
    bloom.forEach((b, i) =>
      b.setSize(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1))),
    )
    camera.aspect = mirrorCam.aspect = heroCam.aspect = width / height
    aim(heroCam, hero.eye, hero.target, hero.fov)
    shared.uNameMat.value.multiplyMatrices(
      heroCam.projectionMatrix,
      heroCam.matrixWorldInverse,
    )
    shared.uNamePos.value.copy(hero.eye)
    name.draw(width / height)
  }

  function drawStatic(sun: THREE.Vector3, crowd: boolean) {
    world.clear()
    if (!heightReady) {
      heightReady = true
      world.add(stone.boxes)
      world.overrideMaterial = heightMat
      renderer.setRenderTarget(height)
      renderer.clear()
      renderer.render(world, camera)
      world.clear()
    }
    if (lastSun.distanceToSquared(sun) > 1e-7 || crowd !== people) {
      people = crowd
      lastSun.copy(sun)
      sunCam.position.set(0, 16, 0).addScaledVector(sun, 80)
      sunCam.up.set(0, 1, 0)
      sunCam.lookAt(0, 16, 0)
      sunCam.updateMatrixWorld()
      shared.uShadowMat.value.multiplyMatrices(
        sunCam.projectionMatrix,
        sunCam.matrixWorldInverse,
      )
      world.add(
        stone.boxes,
        stone.dog,
        ...stone.arcade,
        crowd ? stone.crowd : figure,
      )
      world.overrideMaterial = depthMat
      renderer.setRenderTarget(shadow)
      renderer.clear()
      renderer.render(world, sunCam)
      world.clear()
    }
    world.overrideMaterial = null
  }

  function render(shot: Shot, time: number, fade: number, drop: THREE.Vector3) {
    shared.uTime.value = time
    shared.uFrame.value = (shared.uFrame.value + 1) % 1024
    shared.uSunDir.value.copy(shot.sunDir)
    shared.uSunColor.value.copy(shot.sunColor)
    shared.uSkyColor.value.copy(shot.skyColor)
    shared.uLightMix.value.copy(shot.mix)
    shared.uIgnite.value = shot.ignite
    shared.uWater.value = shot.water
    shared.uCrawl.value.copy(shot.crawl)
    shared.uQuery.value.copy(shot.query)
    shared.uRoute.value.copy(shot.route)
    shared.uRollers.value = shared.uSignal.value = shot.signal
    water.position.y = shot.water
    water.updateMatrixWorld()
    flames.geometry.instanceCount = shot.signal > 0 ? ROLLERS : lamps.length
    shared.uNameGain.value = shot.name
    sky.material.uniforms.uZenith.value.copy(shot.zenith)
    sky.material.uniforms.uHorizon.value.copy(shot.horizon)
    sky.material.uniforms.uGlow.value.copy(shot.glow)
    sky.material.uniforms.uStars.value = Math.max(0, shot.night - 0.5) * 1.6
    drawStatic(shot.sunDir, shot.crowd)

    ripples.reverse()
    rippleMat.uniforms.uPrev.value = ripples[1].texture
    rippleMat.uniforms.uDrop.value.copy(drop)
    pass(rippleMat, ripples[0])
    water.material.uniforms.uRipple.value = ripples[0].texture

    aim(camera, shot.eye, shot.target, shot.fov)
    shared.uPixel.value =
      (2 * Math.tan((shot.fov * Math.PI) / 360)) / scene.height

    const flip = (v: THREE.Vector3) =>
      new THREE.Vector3(v.x, 2 * shot.water - v.y, v.z)
    mirrorCam.up.set(0, -1, 0)
    aim(mirrorCam, flip(shot.eye), flip(shot.target), shot.fov)
    water.material.uniforms.uMirrorMat.value.multiplyMatrices(
      mirrorCam.projectionMatrix,
      mirrorCam.matrixWorldInverse,
    )
    shared.uMirror.value = 1
    world.clear()
    world.add(
      stone.boxes,
      stone.dog,
      ...stone.arcade,
      shot.crowd ? stone.crowd : figure,
      sky,
    )
    if (shot.ignite > 0 || shot.signal > 0) world.add(flames)
    draw(mirror, mirrorCam)
    shared.uMirror.value = 0

    world.add(water)
    if (shot.signal === 0) world.add(stone.bowls)
    if (shot.night < 0.6) world.add(birds)
    draw(scene, camera)

    fogMat.uniforms.uDepth.value = scene.depthTexture
    fogMat.uniforms.uInvViewProj.value.multiplyMatrices(
      camera.matrixWorld,
      camera.projectionMatrixInverse,
    )
    fogMat.uniforms.uEye.value.copy(shot.eye)
    fogMat.uniforms.uFog.value = shot.fog
    pass(fogMat, fogA)
    blur(fogA, fogB, 1, 0)
    blur(fogB, fogA, 0, 1)

    let from: THREE.WebGLRenderTarget = scene
    bloom.forEach((b, i) => {
      downMat.uniforms.uTex.value = from.texture
      downMat.uniforms.uFirst.value = i === 0 ? 1 : 0
      pass(downMat, b)
      from = b
    })
    for (let i = BLOOM_LEVELS - 1; i > 0; i--) {
      upMat.uniforms.uTex.value = bloom[i].texture
      upMat.uniforms.uGain.value = 0.85
      pass(upMat, bloom[i - 1])
    }

    gradeMat.uniforms.uScene.value = scene.texture
    gradeMat.uniforms.uFogTex.value = fogA.texture
    gradeMat.uniforms.uBloom.value = bloom[0].texture
    gradeMat.uniforms.uExposure.value = shot.exposure
    gradeMat.uniforms.uFade.value = fade
    pass(gradeMat, null)
  }

  function warm() {
    world.add(stone.boxes, stone.dog, stone.crowd, stone.bowls, ...stone.arcade)
    world.add(figure, sky, water, flames, birds)
    renderer.setRenderTarget(scene)
    renderer.compile(world, camera)
    renderer.setRenderTarget(null)
    world.clear()
  }

  function draw(target: THREE.WebGLRenderTarget, from: THREE.Camera) {
    renderer.setRenderTarget(target)
    renderer.clear()
    renderer.render(world, from)
  }

  function blur(
    from: THREE.WebGLRenderTarget,
    to: THREE.WebGLRenderTarget,
    x: number,
    y: number,
  ) {
    blurMat.uniforms.uTex.value = from.texture
    blurMat.uniforms.uStep.value.set(x / from.width, y / from.height)
    pass(blurMat, to)
  }

  return { renderer, camera, render, resize, warm }
}

function aim(
  cam: THREE.PerspectiveCamera,
  eye: THREE.Vector3,
  target: THREE.Vector3,
  fov: number,
) {
  cam.position.copy(eye)
  cam.fov = fov
  cam.lookAt(target)
  cam.updateProjectionMatrix()
  cam.updateMatrixWorld()
}
