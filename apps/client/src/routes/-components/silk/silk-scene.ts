import * as THREE from 'three'

import type { Spread } from './print-room'
import {
  depthFragment,
  depthVertex,
  silkFragment,
  silkVertex,
  wallFragment,
  wallVertex,
} from './shaders'

type Dress = {
  ground: THREE.Color
  ink: THREE.Color
  type: THREE.Texture
  wave: number
  a?: Spread
  b?: Spread
}

const SHADOW_SIZE = 1024

export function createSilkScene(eye: THREE.Vector3) {
  const scene = new THREE.Scene()
  const shadowScene = new THREE.Scene()
  const sun = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 12)
  const shadow = new THREE.WebGLRenderTarget(SHADOW_SIZE, SHADOW_SIZE, {
    depthTexture: new THREE.DepthTexture(SHADOW_SIZE, SHADOW_SIZE),
  })
  const blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1)
  blank.needsUpdate = true

  const wall = new THREE.Color()
  const uniforms = {
    uPoints: { value: blank },
    uGrid: { value: new THREE.Vector2(1, 1) },
    uShadow: { value: shadow.depthTexture },
    uLightView: { value: new THREE.Matrix4() },
    uEye: { value: eye },
    uVisible: { value: 1 },
    uWall: { value: wall },
    uFront: { value: blankSide() },
    uBack: { value: blankSide() },
    uFrontType: { value: blank as THREE.Texture },
    uFrontA: { value: blank as THREE.Texture },
    uFrontB: { value: blank as THREE.Texture },
    uBackType: { value: blank as THREE.Texture },
    uBackA: { value: blank as THREE.Texture },
    uBackB: { value: blank as THREE.Texture },
  }

  const sheet = new THREE.PlaneGeometry(1, 1, 240, 150)
  const wallSheet = new THREE.PlaneGeometry(40, 30).translate(0, 0, -0.9)
  const silkMaterial = new THREE.ShaderMaterial({
    vertexShader: silkVertex,
    fragmentShader: silkFragment,
    uniforms,
    side: THREE.DoubleSide,
  })
  const depthMaterial = new THREE.ShaderMaterial({
    vertexShader: depthVertex,
    fragmentShader: depthFragment,
    uniforms,
    side: THREE.DoubleSide,
  })
  const wallMaterial = new THREE.ShaderMaterial({
    vertexShader: wallVertex,
    fragmentShader: wallFragment,
    uniforms,
  })
  const cloth = new THREE.Mesh(sheet, silkMaterial)
  const caster = new THREE.Mesh(sheet, depthMaterial)
  cloth.frustumCulled = false
  caster.frustumCulled = false
  scene.add(new THREE.Mesh(wallSheet, wallMaterial), cloth)
  shadowScene.add(caster)

  function fitCloth(points: THREE.DataTexture, visible: number) {
    uniforms.uPoints.value = points
    uniforms.uGrid.value.set(points.image.width, points.image.height)
    uniforms.uVisible.value = visible
  }

  function aimLight(direction: THREE.Vector3, reach: number) {
    sun.left = sun.bottom = -reach
    sun.right = sun.top = reach
    sun.position.copy(direction).multiplyScalar(5)
    sun.lookAt(0, 0, 0)
    sun.updateProjectionMatrix()
    sun.updateMatrixWorld()
    uniforms.uLightView.value.multiplyMatrices(
      sun.projectionMatrix,
      sun.matrixWorldInverse,
    )
  }

  function dress(name: 'Front' | 'Back', dress: Dress) {
    const side = uniforms[`u${name}`].value
    side.ground.copy(dress.ground)
    side.ink.copy(dress.ink)
    side.wave = dress.wave
    side.hasA = dress.a?.seen ?? 0
    side.hasB = dress.b?.seen ?? 0
    if (dress.a) side.frameA.copy(dress.a.frame)
    if (dress.b) side.frameB.copy(dress.b.frame)
    uniforms[`u${name}Type`].value = dress.type
    uniforms[`u${name}A`].value = dress.a?.texture ?? blank
    uniforms[`u${name}B`].value = dress.b?.texture ?? blank
  }

  function draw(renderer: THREE.WebGLRenderer, camera: THREE.Camera) {
    renderer.setRenderTarget(shadow)
    renderer.clear()
    renderer.render(shadowScene, sun)
    renderer.setRenderTarget(null)
    renderer.render(scene, camera)
  }

  function dispose() {
    for (const item of [
      sheet,
      wallSheet,
      silkMaterial,
      depthMaterial,
      wallMaterial,
      shadow,
      blank,
    ]) {
      item.dispose()
    }
  }

  return { wall, fitCloth, aimLight, dress, draw, dispose }
}

function blankSide() {
  return {
    ground: new THREE.Color(),
    ink: new THREE.Color(),
    frameA: new THREE.Vector4(9, 9, 1, 1),
    frameB: new THREE.Vector4(9, 9, 1, 1),
    wave: 0,
    hasA: 0,
    hasB: 0,
  }
}
