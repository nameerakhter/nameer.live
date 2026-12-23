export const QUAD_VERT = /* glsl */ `
out vec2 vUv;
void main() { vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }
`

export const DOWN_FRAG = /* glsl */ `
precision highp float;
in vec2 vUv;
uniform sampler2D uTex;
uniform float uFirst;
out vec4 outColor;
vec3 take(vec2 o) {
  vec3 c = texture(uTex, vUv + o / vec2(textureSize(uTex, 0))).rgb;
  if (uFirst > .5) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(.7, 2.4, l); c = min(c, vec3(14.)); }
  return c;
}
void main() {
  vec3 c = take(vec2(0)) * 4. + take(vec2(1, 1)) + take(vec2(-1, 1)) + take(vec2(1, -1)) + take(vec2(-1, -1));
  outColor = vec4(c / 8., 1.);
}
`

export const UP_FRAG = /* glsl */ `
precision highp float;
in vec2 vUv;
uniform sampler2D uTex;
uniform float uGain;
out vec4 outColor;
void main() {
  vec2 h = .75 / vec2(textureSize(uTex, 0));
  vec3 c = texture(uTex, vUv + vec2(-h.x * 2., 0)).rgb + texture(uTex, vUv + vec2(h.x * 2., 0)).rgb
    + texture(uTex, vUv + vec2(0, h.y * 2.)).rgb + texture(uTex, vUv + vec2(0, -h.y * 2.)).rgb
    + 2. * (texture(uTex, vUv + h).rgb + texture(uTex, vUv - h).rgb + texture(uTex, vUv + vec2(h.x, -h.y)).rgb + texture(uTex, vUv + vec2(-h.x, h.y)).rgb);
  outColor = vec4(c / 12. * uGain, 1.);
}
`

export const GRADE_FRAG = /* glsl */ `
precision highp float;
in vec2 vUv;
uniform sampler2D uScene;
uniform sampler2D uFogTex;
uniform sampler2D uBloom;
uniform float uExposure;
uniform float uBloomGain;
uniform float uFade;
uniform float uFrame;
uniform vec3 uShadowTint;
out vec4 outColor;
vec3 agx(vec3 v) {
  v = mat3(.842479062253094, .0423282422610123, .0423756549057051, .0784335999999992, .878468636469772, .0784336, .0792237451477643, .0791661274605434, .879142973793104) * v;
  v = clamp((log2(max(v, 1e-6)) + 12.47393) / 16.5, 0., 1.);
  vec3 x2 = v * v, x4 = x2 * x2;
  v = 15.5 * x4 * x2 - 40.14 * x4 * v + 31.96 * x4 - 6.868 * x2 * v + .4298 * x2 + .1191 * v - .00232;
  float l = dot(v, vec3(.2126, .7152, .0722));
  v = pow(max(v, 0.), vec3(1.22));
  v = l + (v - l) * 1.32;
  v = mat3(1.19687900512017, -.0528968517574562, -.0529716355144438, -.0980208811401368, 1.15190312990417, -.0980434501171241, -.0990297440797205, -.0989611768448433, 1.15107367264116) * v;
  return clamp(v, 0., 1.);
}
void main() {
  vec4 fog = texture(uFogTex, vUv);
  vec3 c = texture(uScene, vUv).rgb * fog.a + fog.rgb;
  c += texture(uBloom, vUv).rgb * uBloomGain;
  vec2 q = vUv - .5;
  c *= 1. - dot(q, q) * .75;
  c = agx(c * uExposure);
  c = mix(c, c * c * (3. - 2. * c), .38);
  c += uShadowTint * (1. - c) * .02;
  float g = fract(sin(dot(gl_FragCoord.xy + uFrame, vec2(12.9898, 78.233))) * 43758.5453) - .5;
  c += g * .022;
  outColor = vec4(c * uFade, 1.);
}
`
