import * as THREE from 'three'

type Impression = {
  die: THREE.Texture
  color: THREE.Color
  x: number
  z: number
  width: number
  height: number
  rotation: number
  strength: number
}

const DRY_SECONDS = 2.6

const quadVertex = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const noise = `
  float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float vnoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
`

const impressionShader = `
  ${noise}
  varying vec2 vUv;
  uniform sampler2D uDie;
  uniform vec3 uColor;
  uniform float uSeed, uStrength, uNow; uniform vec2 uSize;
  uniform bool uWetPass;
  void main() {
    vec2 p = vUv * uSize;
    vec2 wobble = vec2(vnoise(p * 40.0 + uSeed), vnoise(p * 40.0 - uSeed)) - 0.5;
    vec2 uv = vUv + wobble * 0.008 / uSize;
    float sharp = texture2D(uDie, uv).r;
    float soft = texture2D(uDie, uv, 3.2).r;
    float wide = texture2D(uDie, uv, 5.5).r;
    float ink = smoothstep(0.3, 0.6, mix(sharp, soft, 0.22));

    float a = uSeed * 6.28;
    float tilt = dot(vUv - 0.5, vec2(cos(a), sin(a)));
    float patchy = vnoise(p * 1.3 + uSeed * 9.0) * 0.6 + vnoise(p * 6.0 + uSeed) * 0.4;
    float grain = vnoise(p * 70.0 + uSeed * 31.0) * 0.6 + vnoise(p * 24.0 + uSeed * 7.0) * 0.4;
    float squeeze = ink * (1.0 - soft) * 1.3 + ink * (1.0 - wide) * 0.25;

    float starved = smoothstep(0.5, 1.05, patchy + tilt * 0.55 - uStrength * 0.18);
    float cover = ink * (1.0 - starved * smoothstep(0.35, 0.72, grain) * 0.85) * min(uStrength * 1.6, 1.0);
    float density = (0.72 + patchy * 0.35 - tilt * 0.3 + squeeze) * (0.55 + uStrength * 0.55);

    if (uWetPass) {
      if (cover < 0.4) discard;
      gl_FragColor = vec4(uNow, 0.0, 0.0, 1.0);
      return;
    }
    gl_FragColor = vec4(mix(vec3(1.0), pow(uColor, vec3(density)), cover), 1.0);
  }
`
export function createInk(renderer: THREE.WebGLRenderer, width: number, height: number, pixels: number) {
  const pixelsPerUnit = Math.min(pixels, renderer.capabilities.maxTextureSize) / Math.max(width, height)
  const target = new THREE.WebGLRenderTarget(width * pixelsPerUnit, height * pixelsPerUnit, {
    generateMipmaps: true,
    minFilter: THREE.LinearMipmapLinearFilter,
    anisotropy: 8,
    depthBuffer: false,
  })
  const wet = new THREE.WebGLRenderTarget((width * pixelsPerUnit) / 2, (height * pixelsPerUnit) / 2, {
    type: THREE.HalfFloatType,
    depthBuffer: false,
  })
  const camera = new THREE.OrthographicCamera(-width / 2, width / 2, height / 2, -height / 2, -1, 1)
  const material = new THREE.ShaderMaterial({
    vertexShader: quadVertex,
    fragmentShader: impressionShader,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      uDie: { value: null },
      uColor: { value: new THREE.Color() },
      uSize: { value: new THREE.Vector2() },
      uSeed: { value: 0 },
      uStrength: { value: 1 },
      uNow: { value: 0 },
      uWetPass: { value: false },
    },
  })
  const blank = new THREE.MeshBasicMaterial({ depthTest: false, toneMapped: false })
  const scene = new THREE.Scene()
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material)
  scene.add(quad)

  function draw(output: THREE.WebGLRenderTarget) {
    const autoClear = renderer.autoClear
    renderer.autoClear = false
    renderer.setRenderTarget(output)
    renderer.render(scene, camera)
    renderer.setRenderTarget(null)
    renderer.autoClear = autoClear
  }

  function clear() {
    quad.position.set(0, 0, 0)
    quad.rotation.z = 0
    quad.scale.set(width, height, 1)
    scene.overrideMaterial = blank
    blank.color.set(0xffffff)
    draw(target)
    blank.color.set(0x000000)
    draw(wet)
    scene.overrideMaterial = null
  }

  function stamp(impression: Impression, now: number) {
    const u = material.uniforms
    quad.position.set(impression.x, -impression.z, 0)
    quad.rotation.z = impression.rotation
    quad.scale.set(impression.width, impression.height, 1)
    u.uDie.value = impression.die
    u.uColor.value.copy(impression.color)
    u.uSize.value.set(impression.width, impression.height)
    u.uSeed.value = Math.random()
    u.uStrength.value = impression.strength
    u.uNow.value = now

    u.uWetPass.value = false
    material.blending = THREE.CustomBlending
    material.blendSrc = THREE.ZeroFactor
    material.blendDst = THREE.SrcColorFactor
    draw(target)
    u.uWetPass.value = true
    material.blending = THREE.NoBlending
    draw(wet)
  }

  clear()
  return { target, wet, stamp, clear }
}

export type Ink = ReturnType<typeof createInk>
export function applyInk(
  material: THREE.MeshStandardMaterial,
  ink: Ink,
  time: { value: number },
  uvExpression: string,
  extraUniforms: Record<string, THREE.IUniform> = {},
) {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, extraUniforms, {
      uInk: { value: ink.target.texture },
      uWet: { value: ink.wet.texture },
      uInkTime: time,
    })
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vSheetUv; varying vec3 vLocal;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSheetUv = uv; vLocal = position;')
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        ${noise}
        varying vec2 vSheetUv; varying vec3 vLocal;
        uniform sampler2D uInk, uWet; uniform float uInkTime;
        ${Object.keys(extraUniforms)
          .map((name) => `uniform mat3 ${name};`)
          .join('\n')}
        float sheetWet = 0.0;`,
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        {
          vec2 inkUv = ${uvExpression};
          diffuseColor.rgb *= texture2D(uInk, inkUv).rgb;
          float t = texture2D(uWet, inkUv).r;
          sheetWet = t > 0.0 ? exp(-(uInkTime - t) / ${DRY_SECONDS.toFixed(1)}) : 0.0;
          diffuseColor.rgb *= 0.965 + 0.05 * vnoise(vLocal.xz * vec2(60.0, 9.0)) + 0.02 * vnoise(vLocal.xz * 190.0);
        }`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.16, sheetWet * 0.85);',
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        {
          vec2 q = vLocal.xz * 46.0;
          float n = vnoise(q);
          vec2 g = vec2(vnoise(q + vec2(0.3, 0.0)) - n, vnoise(q + vec2(0.0, 0.3)) - n);
          normal = normalize(normal + (viewMatrix * vec4(g.x, 0.0, g.y, 0.0)).xyz * mix(0.16, 0.05, sheetWet));
        }`,
      )
  }
}
