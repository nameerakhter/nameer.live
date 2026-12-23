export const WATER_VERT = /* glsl */ `
uniform mat4 uMirrorMat;
out vec3 vWorld;
out vec4 vMirror;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.);
  vWorld = w.xyz;
  vMirror = uMirrorMat * w;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`

export const WATER_FRAG = /* glsl */ `
in vec3 vWorld;
in vec4 vMirror;
uniform sampler2D uMirrorTex;
uniform sampler2D uRipple;
uniform float uSignal;
out vec4 outColor;
float signalH(vec2 p) {
  float r = length(p);
  vec2 bad = roller(0).xy;
  float x = fract((r - uTime * 1.15) / 3.4) * 3.4;
  float ring = exp(-x * 1.5) * sin(x * 9.5) * smoothstep(1.6, 3.4, r) * smoothstep(12.5, 8., r);
  float q = distance(p, bad);
  float y = fract((q - uTime * 1.9) / 1.15) * 1.15;
  float fault = exp(-y * 4.) * sin(y * 26.) * exp(-q * .55);
  return ring * .055 + fault * .03;
}
float waveH(vec2 p) {
  float t = uTime * .035;
  return texture(uNoise, vec3(p * .11 + t * .4, t)).r * .6 + texture(uNoise, vec3(p.yx * .29 - t * .5, t * 1.3)).g * .28
    + texture(uNoise, vec3(p * .83 + t, t * 2.)).b * .07;
}
void main() {
  vec2 p = vWorld.xz;
  float dist = distance(cameraPosition, vWorld);
  float e = .04 + dist * .002;
  float h = waveH(p);
  vec2 g = vec2(waveH(p + vec2(e, 0)) - h, waveH(p + vec2(0, e)) - h) / e;
  vec2 ruv = p / 44. + .5;
  vec2 tx = vec2(1. / 512., 0.);
  vec2 rip = vec2(texture(uRipple, ruv + tx.xy).r - texture(uRipple, ruv - tx.xy).r, texture(uRipple, ruv + tx.yx).r - texture(uRipple, ruv - tx.yx).r);
  vec3 n = normalize(vec3(-g.x * .11 - rip.x * 2.4, 1., -g.y * .11 - rip.y * 2.4));
  vec3 glint = vec3(0.);
  if (uSignal > .001) {
    float s = signalH(p);
    vec2 k = vec2(signalH(p + vec2(.03, 0)) - s, signalH(p + vec2(0, .03)) - s) / .03;
    n = normalize(vec3(n.x - k.x * uSignal, 1., n.z - k.y * uSignal));
    vec3 eye = normalize(cameraPosition - vWorld);
    for (int i = 0; i < 9; i++) {
      vec3 lamp = roller(i);
      vec3 L = vec3(lamp.x, uWater + .3, lamp.y) - vWorld;
      float d2 = dot(L, L);
      L /= sqrt(d2);
      float hit = pow(clamp(dot(reflect(-eye, n), L), 0., 1.), 22.);
      float graze = clamp(dot(n, L), 0., 1.);
      glint += (hit * 2.6 + graze * .16 + max(0., -dot(normalize(L.xz), k)) * 1.5) * lamp.z / (d2 * .16 + 1.);
    }
    glint *= uLampColor * uSignal * .42;
  }
  vec3 V = normalize(cameraPosition - vWorld);
  vec2 uv = vMirror.xy / vMirror.w * .5 + .5 + n.xz * vec2(.55, .9) * clamp(3. / dist, .05, .6);
  vec3 refl = texture(uMirrorTex, clamp(uv, .002, .998)).rgb;
  float fr = .035 + .965 * pow(1. - clamp(dot(n, V), 0., 1.), 5.);
  vec3 body = vec3(.010, .030, .024) * (uSkyColor * uLightMix.x * texture(uProbeSky, probeUv(vWorld + vec3(0, 1, 0))).w + uSunColor * .10 * uLightMix.y + uSunColor * .3 * uLightMix.z);
  outColor = vec4(refl * fr + body + glint, clamp(fr + .35, 0., 1.));
}
`

export const RIPPLE_FRAG = /* glsl */ `
precision highp float;
in vec2 vUv;
uniform sampler2D uPrev;
uniform vec3 uDrop;
out vec4 outColor;
void main() {
  vec2 px = 1. / vec2(textureSize(uPrev, 0));
  vec2 c = texture(uPrev, vUv).rg;
  float n = texture(uPrev, vUv + vec2(px.x, 0)).r + texture(uPrev, vUv - vec2(px.x, 0)).r
    + texture(uPrev, vUv + vec2(0, px.y)).r + texture(uPrev, vUv - vec2(0, px.y)).r;
  float v = (n * .5 - c.g) * .987;
  v += uDrop.z * exp(-dot(vUv - uDrop.xy, vUv - uDrop.xy) * 52000.);
  outColor = vec4(v, c.r, 0., 1.);
}
`
