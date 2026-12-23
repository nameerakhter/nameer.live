export const FLAME_VERT = /* glsl */ `
in vec3 aLamp;
uniform float uRollers;
out vec2 vP;
flat out float vLit;
flat out float vHash;
flat out float vFade;
uniform float uPixel;
void main() {
  float h = hash12(aLamp.xz * 3.1 + aLamp.y);
  vHash = h;
  vLit = lampLit(aLamp, h);
  if (uRollers > .001) {
    vLit = roller(gl_InstanceID).z * uRollers;
  }
  vec3 c = vec3(aLamp.x, max(aLamp.y, uWater) + .13, aLamp.z);
  if (uRollers > .001) c = vec3(roller(gl_InstanceID).x, uWater + .13, roller(gl_InstanceID).y);
  if (aLamp.y < uWater + .01) c.y += .012 * sin(uTime * .9 + aLamp.x * 1.7 + aLamp.z);
  vec3 toCam = normalize(cameraPosition - c);
  c += toCam * .06;
  vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 up = mix(vec3(0, 1, 0), normalize(cross(toCam, right)), .35 + .65 * smoothstep(.6, .95, abs(toCam.y)));
  float dist = distance(cameraPosition, c);
  float size = max(.17, dist * uPixel * 3.2);
  vFade = .17 / size;
  vP = position.xy * 2.;
  vec3 w = c + (right * position.x * 2. + up * position.y * 2.) * size * step(.001, vLit);
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.);
}
`

export const FLAME_FRAG = /* glsl */ `
in vec2 vP;
flat in float vLit;
flat in float vHash;
flat in float vFade;
uniform float uMirror;
out vec4 outColor;
void main() {
  vec2 p = vP;
  float t = uTime * (5. + vHash * 3.) + vHash * 60.;
  float y = p.y * .5 + .5;
  p.x += sin(t + y * 3.) * .10 * y * y;
  float grow = .55 + .45 * vLit;
  vec2 q = vec2(p.x / (.17 + .02 * sin(t * 1.3)), (p.y + .12) / (.52 * grow));
  q.x *= 1. + max(0., q.y) * 1.5;
  float body = smoothstep(1., .25, length(q));
  float halo = exp(-dot(p, p) * 5.5) * .10 * (1. - smoothstep(.7, 1., length(p)));
  vec3 c = mix(vec3(1., .24, .02), vec3(1., .62, .22), smoothstep(.3, .95, body)) * body * 11.;
  c += vec3(1., .32, .06) * halo * 5.;
  float flick = .85 + .15 * sin(t * 1.7);
  outColor = vec4(c * vLit * flick * uLampColor.r * mix(1., vFade, .65), 1.);
}
`
