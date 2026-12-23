const COMMON = `#version 300 es
precision highp float;
uniform vec2 uView;
uniform vec2 uOrigin;
uniform vec2 uEye;
uniform float uZoom;
uniform vec2 uSun;
uniform float uTime;
`

export const FIGURE_VERT = `${COMMON}
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNormal;
layout(location=2) in float aPart;
layout(location=3) in vec4 iPlace;
layout(location=4) in vec4 iMotion;
layout(location=5) in vec4 iTop;
layout(location=6) in vec4 iLow;
uniform float uShadow;
out vec3 vColor;
out vec3 vNormal;
out float vHeight;
out float vOcc;
out vec3 vLocal;
flat out int vPart;

const float CAMERA = 1150.0;

vec3 swing(vec3 p, vec3 pivot, float a) {
  vec3 q = p - pivot; float c = cos(a), s = sin(a);
  return pivot + vec3(q.x, q.y * c - q.z * s, q.y * s + q.z * c);
}
vec3 spin(vec3 n, float a) { return swing(n, vec3(0), a); }

void main() {
  vec3 p = aPos, n = aNormal;
  int part = int(aPart + .5);
  int kind = int(iTop.a + .5);
  bool skirt = (kind & 1) == 1, umbrella = (kind & 2) == 2, bag = (kind & 4) == 4;
  float seed = iLow.a;
  float step_ = sin(iMotion.x) * iMotion.y;
  vec3 top = iTop.rgb, low = iLow.rgb;
  vec3 skin = mix(vec3(.72,.47,.32), vec3(.40,.24,.16), fract(seed * 7.31));
  vec3 hair = mix(vec3(.075,.055,.06), vec3(.20,.12,.09), step(.82, fract(seed * 3.7)));
  if (fract(seed * 13.7) > .9) hair = vec3(.78,.76,.74);
  vec3 color = top;
  bool drop = false;
  float bob = abs(cos(iMotion.x)) * iMotion.y * .035;

  if (part == 1) color = skin;
  else if (part == 2) color = hair;
  else if (part == 3 || part == 4) {
    float side = part == 3 ? -1. : 1.;
    vec3 pivot = vec3(side * .13, 0., .785);
    float a = side * step_ * .75;
    float up = iMotion.z * (2.75 + .28 * sin(uTime * 7. + seed * 30. + side));
    if (umbrella && part == 4) up = 1.5;
    p = swing(p, pivot, a + up); n = spin(n, a + up);
    p.x += side * iMotion.z * .09 * smoothstep(.8, 1.1, p.z);
    color = aPos.z < .62 ? skin : top;
  }
  else if (part == 5 || part == 6) {
    float side = part == 5 ? 1. : -1.;
    float a = side * step_ * .7;
    p = swing(p, vec3(0., 0., .47), a); n = spin(n, a);
    color = aPos.z < .045 ? vec3(.12,.09,.1) : low;
  }
  else if (part == 7) { drop = !skirt; color = mix(low, top, .25 + .5 * step(.93, fract(aPos.z * 9.))); p.y += step_ * .05 * (1. - aPos.z * 1.7); }
  else if (part == 8) { drop = !umbrella; color = mix(low, vec3(1.,.97,.9), step(.5, fract(atan(aPos.y - .02, aPos.x) * 4. / 3.14159 + .01))); }
  else if (part == 9) { drop = !bag; color = low * .55; }
  else if (part >= 20) {
    if (part == 23 || part == 24) {
      float side = part == 23 ? 1. : -1.;
      float a = side * step_ * .8;
      p = swing(p, vec3(0., aPos.y > 0. ? .25 : -.27, .5), a);
    }
    if (part == 25) { p.x += sin(uTime * 13.) * .16 * smoothstep(-.36, -.6, aPos.y); }
  }
  if (part < 20) p.z += bob;
  float c = cos(iPlace.z), s = sin(iPlace.z);
  mat2 turn = mat2(c, s, -s, c);
  vec3 w = vec3(turn * p.xy, p.z) * iPlace.w;
  vec2 ground = iPlace.xy + w.xy;
  float z = w.z;
  if (uShadow > .5) { ground += uSun * z; z = 0.; }
  float persp = 1. / (1. - z * uZoom / CAMERA);
  vec2 px = uEye + (ground - uEye) * persp * uZoom - uOrigin;
  gl_Position = vec4(px / uView * vec2(2., -2.) + vec2(-1., 1.), .5 - z / 400., 1.);
  if (drop) gl_Position = vec4(2., 2., 2., 1.);
  vColor = color;
  vNormal = vec3(turn * n.xy, n.z);
  vHeight = p.z;
  vOcc = iMotion.w;
  vLocal = aPos;
  vPart = part;
}`

export const FIGURE_FRAG = `#version 300 es
precision highp float;
uniform float uShadow;
uniform vec4 uShade;
uniform vec2 uSun;
uniform vec3 uSunColor;
uniform vec3 uSky;
in vec3 vColor; in vec3 vNormal; in float vHeight; in float vOcc;
in vec3 vLocal;
flat in int vPart;
out vec4 o;

vec3 coat() {
  vec3 white = vec3(.97,.94,.88), brown = vec3(.60,.31,.13);
  if (vPart == 21) return mix(brown, white, smoothstep(.034, .026, abs(vLocal.x)));
  if (vPart == 22) return vLocal.y > .7 ? vec3(.08) : brown * .62;
  if (vPart == 25) return mix(brown, white, smoothstep(.78, .8, vLocal.z));
  if (vPart != 20) return white;
  float saddle = length((vLocal.xy - vec2(.03, .1)) / vec2(.15, .19));
  float rump = length((vLocal.xy - vec2(-.04, -.3)) / vec2(.12, .1));
  float edge = .06 * sin(vLocal.x * 60. + vLocal.y * 34.);
  return mix(brown, white, smoothstep(.97, 1.03, min(saddle, rump) + edge));
}

void main() {
  if (uShadow > .5) { o = vec4(uShade.rgb * uShade.a, uShade.a); return; }
  vec3 n = normalize(vNormal);
  vec3 l = normalize(vec3(-uSun, 1.));
  float lit = max(dot(n, l), 0.);
  lit *= smoothstep(vOcc - .12, vOcc + .12, vHeight);
  float open = mix(.45, 1., smoothstep(0., .95, vHeight));
  vec3 c = pow(vPart >= 20 ? coat() : vColor, vec3(2.2));
  c *= uSky * (.62 + .38 * n.z) * open + uSunColor * lit;
  o = vec4(pow(c, vec3(1. / 2.2)), 1.);
}`

export const RIVER_VERT = `${COMMON}
uniform vec4 uRect;
out vec2 vPage;
void main() {
  vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  vPage = uRect.xy + q * uRect.zw;
  vec2 px = uEye + (vPage - uEye) * uZoom - uOrigin;
  gl_Position = vec4(px / uView * vec2(2., -2.) + vec2(-1., 1.), .9, 1.);
}`

export const RIVER_FRAG = `${COMMON}
uniform vec4 uRiver;
uniform vec4 uBridges;
in vec2 vPage;
out vec4 o;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
}
float fbm(vec2 p) { return noise(p) * .55 + noise(p * 2.1 + 7.) * .3 + noise(p * 4.3 + 3.) * .15; }

void over(inout vec4 base, vec3 c, float a) { base = vec4(mix(base.rgb, c, a), max(base.a, a)); }

void main() {
  float s = uRiver.w;
  float mid = uRiver.x + uRiver.z * sin(vPage.x * .0042 / s + .6) + uRiver.z * .35 * sin(vPage.x * .011 / s);
  float d = vPage.y - mid;
  float edge = abs(d) - uRiver.y;
  vec4 col = vec4(0.);


  float stairs = 44. * s;
  if (edge < stairs) {
    float k = edge / (11. * s);
    vec3 stone = mix(vec3(.80,.50,.36), vec3(.99,.83,.66), clamp(floor(k) / 3., 0., 1.));
    stone *= 1. - .25 * smoothstep(.78, 1., d > 0. ? fract(k) : 1. - fract(k));
    stone *= .93 + .12 * noise(vPage * vec2(.09, .6) / s);
    float joint = step(.975, fract(vPage.x / (62. * s) + floor(k) * .37));
    over(col, stone * (1. - joint * .22), 1.);
  }
  if (edge < 0.) {
    float depth = smoothstep(0., -70. * s, edge);
    vec2 flow = vPage / s * vec2(.011, .026);
    float t = uTime * .22;
    float warp = fbm(flow + vec2(-t, t * .3));
    float wave = fbm(flow * 2.4 + vec2(-t * 2.2, warp * 2.2));
    vec3 water = mix(vec3(.20,.62,.62), vec3(.03,.30,.43), depth);
    water = mix(water, vec3(.36,.76,.72), smoothstep(.48, .78, wave) * .5);
    float crest = smoothstep(.028, 0., abs(fract(warp * 5. + wave * 1.3) - .5) - .012);
    water += vec3(1.,.92,.72) * crest * .13;
    float glint = smoothstep(.80, .9, noise(vPage / s * vec2(.11, .34) + vec2(-uTime * 1.3, uTime * .5))) * smoothstep(.5, .7, wave);
    water = mix(water, vec3(1.,.96,.82), glint * .85);
    float foam = smoothstep(-9. * s, -1. * s, edge + 4. * s * sin(wave * 12. + uTime));
    water = mix(water, vec3(.93,.98,.94), foam * .62);

    vec2 cell = vPage / (92. * s); cell.x -= uTime * .16;
    vec2 id = floor(cell);
    if (hash(id + 3.) > .52) {
      vec2 at = vec2(hash(id), hash(id + 9.)) * .6 + .2;
      vec2 q = (cell - id - at) * 92.; q.y += sin(uTime + id.x * 3.) * 2.;
      float r = length(q);
      water = mix(water, vec3(.02,.16,.25), .4 * smoothstep(9., 5., length(q - vec2(4., 4.))));
      water += vec3(1.,.55,.12) * .6 * exp(-r * .10);
      water = mix(water, vec3(.16,.42,.16), smoothstep(6.6, 5.6, r));
      float petals = 4.6 + .7 * sin(atan(q.y, q.x) * 7. + id.x);
      water = mix(water, vec3(1.,.48,.08), smoothstep(petals + .5, petals - .5, r));
      water = mix(water, vec3(1.,.95,.62), smoothstep(2.1, 1.3, r));
    }
    over(col, water, 1.);
  }


  for (int i = 0; i < 3; i++) {
    float bx = uBridges[i];
    if (bx < -9000.) continue;
    float x = vPage.x - bx, w = uBridges.w;
    if (edge > 22. * s) continue;
    if (edge < 0.) {
      float under = smoothstep(16. * s, 0., x - w) * step(w, x);
      over(col, vec3(.01,.13,.22), under * .6);
      float pontoon = abs(fract(d / (58. * s)) - .5) * 58. * s;
      float hull = length(vec2(max(abs(x) - w - 3. * s, 0.), pontoon)) - 11. * s;
      over(col, mix(vec3(.13,.15,.2), vec3(.34,.36,.42), smoothstep(0., -9. * s, hull)), smoothstep(1., -1., hull) * step(w, abs(x)));
    }
    if (abs(x) < w) {
      float plank = floor(vPage.y / (7. * s));
      vec3 wood = mix(vec3(.70,.44,.25), vec3(.90,.66,.42), hash(vec2(plank, float(i))));
      wood *= .9 + .16 * noise(vec2(vPage.x * .3, vPage.y * 1.4));
      wood *= 1. - .4 * step(.86, fract(vPage.y / (7. * s)));
      wood = mix(wood, vec3(.98,.93,.84), step(w - 3.5 * s, abs(x)));
      over(col, wood, 1.);
    }
  }
  o = vec4(col.rgb * col.a, col.a);
}`

export const LAMP_VERT = `${COMMON}
layout(location=3) in vec4 iPlace;
layout(location=6) in vec4 iLow;
uniform float uRatio;
void main() {
  vec2 px = uEye + (iPlace.xy - uEye) * uZoom - uOrigin;
  bool lit = fract(iLow.a * 91.7) > .87;
  gl_Position = lit ? vec4(px / uView * vec2(2., -2.) + vec2(-1., 1.), .8, 1.) : vec4(2., 2., 2., 1.);
  gl_PointSize = iPlace.w * 5.2 * uRatio * uZoom * (.94 + .06 * sin(uTime * 3. + iLow.a * 80.));
}`

export const LAMP_FRAG = `#version 300 es
precision highp float;
uniform float uGlow;
out vec4 o;
void main() {
  float r = length(gl_PointCoord - .5) * 2.;
  float a = pow(max(0., 1. - r), 2.2) * .62 * uGlow;
  o = vec4(vec3(1., .62, .24) * a, a);
}`
