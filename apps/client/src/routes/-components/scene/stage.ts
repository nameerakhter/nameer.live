import * as THREE from 'three'

import { applyContactShade } from './contact-shade'
import { createEnvironment, createWindowLight } from './lights'

const FLOOR = '#8a1c10'
const NEAR = 12
const FAR = 60
const softShadow = `
  float linearShadowDepth(float z) { return ${NEAR}.0 * ${FAR}.0 / (${FAR}.0 - z * (${FAR}.0 - ${NEAR}.0)); }
  float contactShadow(sampler2D map, vec3 coord) {
    float angle = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2831853;
    float receiver = linearShadowDepth(coord.z);
    float blockers = 0.0, total = 0.0;
    for (int i = 0; i < 10; i++) {
      float r = sqrt((float(i) + 0.5) / 10.0), t = float(i) * 2.399963 + angle;
      float d = texture2D(map, coord.xy + r * vec2(cos(t), sin(t)) * 0.022).r;
      if (d < coord.z) { blockers += linearShadowDepth(d); total++; }
    }
    if (total < 0.5) return 1.0;
    float gap = max(receiver - blockers / total, 0.0);
    float radius = clamp(gap * 0.0024, 0.0008, 0.016);
    float lit = 0.0;
    for (int i = 0; i < 20; i++) {
      float r = sqrt((float(i) + 0.5) / 20.0), t = float(i) * 2.399963 + angle;
      lit += step(coord.z, texture2D(map, coord.xy + r * vec2(cos(t), sin(t)) * radius).r);
    }
    return lit / 20.0;
  }
`

function installSoftShadows() {
  const chunk = THREE.ShaderChunk.shadowmap_pars_fragment
  if (chunk.includes('contactShadow')) return
  THREE.ShaderChunk.shadowmap_pars_fragment = chunk
    .replace('#ifdef USE_SHADOWMAP', `#ifdef USE_SHADOWMAP\n${softShadow}`)
    .replace(
      'float depth = texture2D( shadowMap, shadowCoord.xy ).r;',
      'return mix( 1.0, contactShadow( shadowMap, shadowCoord.xyz ), shadowIntensity );\nfloat depth = 1.0;',
    )
}

export function createStage(canvas: HTMLCanvasElement) {
  installSoftShadows()
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.toneMappingExposure = 0.97
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.BasicShadowMap

  const scene = new THREE.Scene()
  scene.background = new THREE.Color(FLOOR)
  scene.environment = createEnvironment(renderer)
  scene.environmentIntensity = 0.72

  const sun = new THREE.SpotLight(0xfff3e2, 3.6, 0, 0.6, 0.75, 0)
  sun.position.set(-15, 24, -15)
  sun.castShadow = true
  sun.map = createWindowLight()
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.camera.near = NEAR
  sun.shadow.camera.far = FAR
  sun.shadow.bias = -0.0006
  sun.shadow.normalBias = 0.05
  scene.add(sun, sun.target)

  const wide = new THREE.DirectionalLight(0xffe9cb, 0)
  wide.position.set(-15, 24, -15)
  scene.add(wide)

  const floorMaterial = new THREE.MeshPhysicalMaterial({ color: FLOOR, roughness: 0.62, clearcoat: 0.22, clearcoatRoughness: 0.24, envMapIntensity: 0.7 })
  floorMaterial.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        float fh(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
        float fn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
          return mix(mix(fh(i), fh(i+vec2(1,0)), f.x), mix(fh(i+vec2(0,1)), fh(i+vec2(1,1)), f.x), f.y); }`,
      )
      .replace(
        '#include <map_fragment>',
        `float stain = fn(vGround.xz * 0.35) * 0.5 + fn(vGround.xz * 1.3 + 7.0) * 0.3 + fn(vGround.xz * 6.0) * 0.2;
        diffuseColor.rgb *= 0.78 + stain * 0.42;
        diffuseColor.rgb *= 0.97 + 0.06 * fn(vGround.xz * 90.0);`,
      )
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor *= 0.7 + stain * 0.6;')
  }
  applyContactShade(floorMaterial)
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(600, 600).rotateX(-Math.PI / 2), floorMaterial)
  floor.receiveShadow = true
  scene.add(floor)

  const camera = new THREE.PerspectiveCamera(26, 1, 1, 600)
  return { renderer, scene, camera, sun, wide }
}

export type Stage = ReturnType<typeof createStage>
