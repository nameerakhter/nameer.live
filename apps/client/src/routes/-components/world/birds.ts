import * as THREE from 'three'

import { random } from './layout'
import { COMMON } from './shaders/common'

const VERT = /* glsl */ `
in vec4 aBird;
out float vShade;
void main() {
  float h = aBird.w;
  float a = uTime * (.16 + h * .07) + aBird.x;
  float r = aBird.y;
  vec3 c = vec3(cos(a) * r - 4., aBird.z + sin(a * 2.3 + h * 9.) * 2., sin(a * 1.0) * r * .8 - 10.);
  vec3 fwd = normalize(vec3(-sin(a) * r, cos(a * 2.3 + h * 9.) * 4.6, cos(a) * r * .8));
  vec3 side = normalize(cross(vec3(0, 1, 0), fwd) + vec3(0, .25, 0));
  vec3 up = cross(fwd, side);
  float beat = sin(uTime * (11. + h * 4.) + h * 30.) * smoothstep(-.4, .3, sin(uTime * .7 + h * 20.));
  float span = abs(position.x);
  vec3 w = c + side * position.x * .42 * (1. - .2 * abs(beat)) + fwd * position.z * .34 + up * (span * span * beat * .32 + .05 * span);
  vShade = .5 + .5 * dot(up, uSunDir);
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.);
}
`
const FRAG = /* glsl */ `
in float vShade;
out vec4 outColor;
void main() { outColor = vec4(vec3(.05, .045, .045) * uSkyColor + uSunColor * .035 * vShade, 1.); }
`

export function buildBirds(shared: Record<string, THREE.IUniform>) {
  const rnd = random(5)
  const g = new THREE.InstancedBufferGeometry()
  const tri = [
    [0, 0.3],
    [-0.55, 0.12],
    [0, -0.12],
    [-0.55, 0.12],
    [-1, -0.22],
    [0, -0.12],
    [0, 0.3],
    [0, -0.12],
    [0.55, 0.12],
    [0.55, 0.12],
    [0, -0.12],
    [1, -0.22],
    [0, 0.55],
    [-0.12, 0],
    [0.12, 0],
    [-0.1, 0.05],
    [-0.16, -0.62],
    [0.16, -0.62],
    [-0.1, 0.05],
    [0.16, -0.62],
    [0.1, 0.05],
  ]
  g.setAttribute(
    'position',
    new THREE.BufferAttribute(
      new Float32Array(tri.flatMap(([x, z]) => [x, 0, z])),
      3,
    ),
  )
  const flock = Array.from({ length: 26 }, (_, i) => {
    const group = i % 3
    return [
      group * 2.1 + rnd() * 0.75,
      9 + group * 3 + rnd() * 4,
      21 + group * 4 + rnd() * 4,
      rnd(),
    ]
  })
  g.setAttribute(
    'aBird',
    new THREE.InstancedBufferAttribute(new Float32Array(flock.flat()), 4),
  )
  g.instanceCount = flock.length
  const mesh = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      vertexShader: COMMON + VERT,
      fragmentShader: COMMON + FRAG,
      uniforms: shared,
      side: THREE.DoubleSide,
    }),
  )
  mesh.frustumCulled = false
  return mesh
}
