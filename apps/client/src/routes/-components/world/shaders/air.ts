export const SKY_VERT = /* glsl */ `
out vec3 vDir;
void main() {
  vDir = position;
  gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.);
  gl_Position.z = gl_Position.w * .999999;
}
`

export const SKY_FRAG = /* glsl */ `
in vec3 vDir;
uniform vec3 uZenith;
uniform vec3 uHorizon;
uniform vec3 uGlow;
uniform float uStars;
out vec4 outColor;
float cloud(vec2 p) {
  float s = 0., a = .5;
  for (int i = 0; i < 5; i++) { s += a * texture(uNoise, vec3(p, .13 * float(i) + uTime * .0015)).r; p = p * 2.03 + .17; a *= .5; }
  return s;
}
void main() {
  vec3 d = normalize(vDir);
  float h = max(d.y, 0.);
  vec3 c = mix(uHorizon, uZenith, 1. - exp(-h * 3.2));
  float s = max(0., dot(d, uSunDir));
  c += uGlow * (pow(s, 6.) * .35 + pow(s, 60.) * .8 + pow(s, 1800.) * 14.);
  vec2 cp = d.xz / (h + .16) * .07 + uTime * .0004;
  float cl = smoothstep(.47, .72, cloud(cp));
  c = mix(c, uHorizon * 1.15 + uGlow * (.12 + pow(s, 4.) * .6), cl * .65 * smoothstep(.0, .25, h));
  if (uStars > .01) {
    vec3 g = floor(d * 210.);
    float r = hash12(g.xy + g.z * 17.);
    float tw = .6 + .4 * sin(uTime * 2. + r * 900.);
    c += step(.9975, r) * smoothstep(.55, .1, length(fract(d * 210.) - .5)) * tw * uStars * (1. - cl);
  }
  outColor = vec4(c, 1.);
}
`

export const FOG_FRAG = /* glsl */ `
in vec2 vUv;
uniform sampler2D uDepth;
uniform mat4 uInvViewProj;
uniform vec3 uEye;
uniform float uFog;
uniform float uFrame;
out vec4 outColor;
void main() {
  float z = texture(uDepth, vUv).r;
  vec4 w = uInvViewProj * vec4(vec3(vUv, z) * 2. - 1., 1.);
  vec3 ray = w.xyz / w.w - uEye;
  float len = length(ray);
  ray /= len;
  float far = min(len, 85.);
  const int N = 20;
  float dt = far / float(N);
  float jit = ign(gl_FragCoord.xy + mod(uFrame, 16.) * 5.588);
  float mu = dot(ray, uSunDir);
  float ph = mix(.55, (1. - .42) / pow(1. + .42 - 2. * .65 * mu, 1.5), .6);
  bool sunny = uSunColor.r > .001;
  vec3 sum = vec3(0.);
  float tr = 1.;
  for (int i = 0; i < N; i++) {
    vec3 p = uEye + ray * (float(i) + jit) * dt;
    float inside = smoothstep(TOP + 14., TOP - 4., p.y);
    float puff = texture(uNoise, p * vec3(.035, .05, .035) + vec3(uTime * .004, -uTime * .003, 0.)).r;
    float d = uFog * (.25 + inside) * (.35 + 1.3 * smoothstep(.3, .75, puff));
    vec3 uvw = probeUv(p);
    vec3 L = vec3(0.);
    if (sunny) {
      vec4 q = uShadowMat * vec4(p, 1.);
      vec3 c = q.xyz * .5 + .5;
      L = uSunColor * step(c.z, texture(uShadow, c.xy).r) * ph;
    }
    L += uSkyColor * uLightMix.x * texture(uProbeSky, uvw).w * .55;
    if (sunny && uLightMix.y > .001) L += uSunColor * .45 * uLightMix.y * texture(uProbeMorning, uvw).w;
    if (sunny && uLightMix.z > .001) L += uSunColor * .45 * uLightMix.z * texture(uProbeLate, uvw).w;
    if (uLightMix.w > .0001) L += uLampColor * vec3(1., .55, .25) * uLightMix.w * texture(uProbeLamps, uvw).w * .8;
    if (uNameGain > .001) L += nameLight(p) * uNameGain * .05;
    float a = exp(-d * dt);
    sum += tr * L * (1. - a);
    tr *= a;
  }
  outColor = vec4(sum, tr);
}
`

export const FOG_BLUR_FRAG = /* glsl */ `
precision highp float;
in vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uStep;
out vec4 outColor;
void main() {
  vec4 s = texture(uTex, vUv) * .227;
  s += (texture(uTex, vUv + uStep * 1.385) + texture(uTex, vUv - uStep * 1.385)) * .316;
  s += (texture(uTex, vUv + uStep * 3.231) + texture(uTex, vUv - uStep * 3.231)) * .0703;
  outColor = s;
}
`
