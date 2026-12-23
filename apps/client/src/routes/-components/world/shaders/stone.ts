import { LANDING, RISE, RUN, STEPS, TIERS } from '../layout'

import { f } from './common'

export const STONE_VERT = /* glsl */ `
in float aKind;
in float aSeed;
out vec3 vWorld;
out vec3 vLocal;
out vec3 vNormalL;
flat out vec3 vHalf;
flat out vec2 vTurn;
flat out float vKind;
flat out float vSeed;
void main() {
  vec3 sc = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
  vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.);
  if (aKind == 6.) w.y += max(0., uWater - instanceMatrix[3].y);
  if (aKind == 4. || aKind == 8. || aKind == 9.) {
    float sway = position.y * position.y;
    w.x += sin(uTime * .9) * .006 * sway + (aKind == 4. ? sin(uTime * 1.6 + position.y * 5. + position.x * 9.) * .008 * max(0., 1. - position.y) : 0.);
    w.z += sin(uTime * .63 + 1.) * .007 * sway;
  }
  if (aKind == 10.) w.x += sin(uTime * 1.1 + aSeed * 40.) * .02 * position.y;
  if (aKind == 11.) w.y += sin(uTime * 1.5) * .006 * smoothstep(.06, .18, position.y);
  vWorld = w.xyz;
  vLocal = position * sc;
  vHalf = sc * .5;
  vNormalL = normal;
  vTurn = vec2(instanceMatrix[0].x, instanceMatrix[0].z) / sc.x;
  vKind = aKind;
  vSeed = aSeed;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`

export const STONE_FRAG = /* glsl */ `
in vec3 vWorld;
in vec3 vLocal;
in vec3 vNormalL;
flat in vec3 vHalf;
flat in vec2 vTurn;
flat in float vKind;
flat in float vSeed;
uniform sampler2D uStoneColor;
uniform sampler2D uStoneNormal;
uniform sampler2D uHeight;
uniform float uMirror;
out vec4 outColor;

vec3 toWorld(vec3 v) { return vec3(v.x * vTurn.x - v.z * vTurn.y, v.y, v.x * vTurn.y + v.z * vTurn.x); }

float heightAt(vec2 xz) { return texture(uHeight, xz / 70. + .5).r; }

float contactAO(vec3 p, vec3 n) {
  if (max(abs(p.x), abs(p.z)) > ARCADE - .4) return 1.;
  float up = step(.5, n.y);
  p += n * .025;
  float o = 0., wsum = 0.;
  float a0 = ign(gl_FragCoord.xy) * PI * .333;
  for (int i = 0; i < 6; i++) {
    float a = a0 + float(i) * PI / 3.;
    vec2 d = vec2(cos(a), sin(a));
    float facing = mix(max(0., dot(d, n.xz)), 1., up);
    if (facing < .05) continue;
    for (int j = 0; j < 2; j++) {
      float r = j == 0 ? .13 : .42;
      float s = (heightAt(p.xz + d * r) - p.y) / r;
      o += facing * mix(clamp(s * .5 + .5, 0., 1.), clamp(s, 0., 1.), up);
      wsum += facing;
    }
  }
  o /= max(wsum, .001);
  return mix(1. - o * .72, 1. - o * .9, up);
}

float sunShadow(vec3 p, vec3 n) {
  vec4 q = uShadowMat * vec4(p + n * .045 + uSunDir * .02, 1.);
  vec3 c = q.xyz * .5 + .5;
  float rot = ign(gl_FragCoord.xy) * 2. * PI;
  float blockers = 0., gap = 0.;
  for (int i = 0; i < 6; i++) {
    float r = sqrt((float(i) + .5) / 6.) * .0032;
    float a = rot + float(i) * 2.399963;
    float d = texture(uShadow, c.xy + vec2(cos(a), sin(a)) * r).r;
    if (d < c.z - .0004) { blockers += 1.; gap += c.z - d; }
  }
  if (blockers == 0.) return 1.;
  float spread = clamp(gap / blockers * .012, uShadowTexel * 1.1, .0032);
  float lit = 0.;
  for (int i = 0; i < 12; i++) {
    float r = sqrt((float(i) + .5) / 12.) * spread;
    float a = rot + float(i) * 2.399963;
    lit += step(c.z - .0004, texture(uShadow, c.xy + vec2(cos(a), sin(a)) * r).r);
  }
  return lit / 12.;
}

vec3 fromWall(vec3 v, bool side, float s) { return side ? vec3(s * v.z, v.y, v.x) : vec3(v.x, v.y, s * v.z); }

float flightLight(vec3 p, vec3 n, float cu, float sg, float tier, bool side, float s) {
  float ld = BASE + tier * LEDGE - FLIGHT_DEPTH + .1;
  vec3 a = vec3(cu + sg * ${f(LANDING / 2 + RUN / 2)}, (tier + 1.) * TIER_H + .11, ld);
  vec3 b = vec3(cu + sg * ${f(LANDING / 2 + (STEPS - 0.5) * RUN)}, tier * TIER_H + ${f(RISE)} + .11, ld);
  float len = distance(a, b);
  vec3 dir = (b - a) / len;
  float along = dot(p - a, dir);
  vec3 q = a + dir * clamp(along, 0., len);
  vec3 v = q - p;
  float r = length(v);
  float reach = max(0., 1. - r * r / 3.6);
  if (reach <= 0.) return 0.;
  float lit = lampLit(fromWall(q - vec3(0., .11, 0.), side, s), .5);
  if (lit <= 0.) return 0.;
  float h = max(.12, length(p - a - dir * along));
  float glow = (atan((len - along) / h) + atan(along / h)) / h * 2.6;
  return glow * reach * reach * lit * clamp(dot(n, v) / (r + .01) * .8 + .2, 0., 1.);
}

float lampsNear(vec3 p, vec3 n) {
  float ax = abs(p.x), az = abs(p.z);
  bool side = ax > az;
  float d = side ? ax : az;
  float u = side ? p.z : p.x;
  float s = side ? sign(p.x) : sign(p.z);
  if (d > RIM + 1.5 || p.y > TOP + 1.) return 0.;
  vec3 ln = side ? vec3(n.z, n.y, n.x * s) : vec3(n.x, n.y, n.z * s);
  vec3 lp = vec3(u, p.y, d);
  float m = round(u / PITCH);
  float sg = u < m * PITCH ? -1. : 1.;
  float sum = 0.;
  for (int k = -1; k < 2; k++) {
    float tier = floor((p.y - .35) / TIER_H) + float(k);
    if (tier < 0. || tier > ${f(TIERS - 1)}) continue;
    float count = floor((BASE + tier * LEDGE - FLIGHT_DEPTH - .1 - ${f(LANDING / 2 + STEPS * RUN)}) / PITCH);
    if (abs(m) <= count) {
      sum += flightLight(lp, ln, m * PITCH, sg, tier, side, s) + flightLight(lp, ln, m * PITCH, -sg, tier, side, s);
      float near = clamp(floor((abs(u - m * PITCH) - ${f(LANDING / 2)}) / ${f(RUN)}), 0., ${f(STEPS - 1)});
      for (int i = -1; i < 2; i++) {
        float st = near + float(i);
        if (st > ${f(STEPS - 1)}) continue;
        float lu = st < 0. ? 0. : ${f(LANDING / 2)} + (st + .5) * ${f(RUN)};
        float lh = st < 0. ? TIER_H : (${f(STEPS)} - st) * ${f(RISE)};
        vec3 lamp = vec3(m * PITCH + sg * lu, tier * TIER_H + lh + .11, BASE + tier * LEDGE - FLIGHT_DEPTH + .1);
        vec3 v = lamp - lp;
        float r2 = dot(v, v);
        float reach = max(0., 1. - r2 / .09);
        if (reach <= 0.) continue;
        vec3 w = fromWall(lamp, side, s);
        float h = hash12(w.xz * 3.1 + w.y);
        float flick = .8 + .2 * sin(uTime * (7. + h * 5.) + h * 40.);
        sum += clamp(dot(ln, v) / sqrt(r2 + 1e-4) * .8 + .2, 0., 1.) / (r2 + .02) * reach * reach * lampLit(w, h) * flick;
      }
    }
    if (abs(m + sg) <= count) sum += flightLight(lp, ln, (m + sg) * PITCH, -sg, tier, side, s);
  }
  return sum;
}

void main() {
  if (uMirror > .5 && vWorld.y < uWater - .3) discard;
  vec3 nl = normalize(vNormalL);
  vec3 an = abs(nl);
  vec3 T, B;
  vec2 uv, e;
  if (an.y > max(an.x, an.z)) { uv = vLocal.xz; T = vec3(1, 0, 0); B = vec3(0, 0, 1); e = vHalf.xz - abs(vLocal.xz); }
  else if (an.z > an.x) { uv = vLocal.xy; T = vec3(1, 0, 0); B = vec3(0, 1, 0); e = vHalf.xy - abs(vLocal.xy); }
  else { uv = vLocal.zy; T = vec3(0, 0, 1); B = vec3(0, 1, 0); e = vHalf.zy - abs(vLocal.zy); }

  float dist = distance(cameraPosition, vWorld);
  vec3 geoN = normalize(toWorld(nl));
  float seed = vSeed;
  vec2 cell = vec2(dot(vLocal, T), dot(vLocal, B));
  bool masonry = vKind == 7.;
  if (masonry && an.y < .5) {
    float along = an.z > an.x ? (abs(vWorld.x) > abs(vWorld.z) ? vWorld.z : vWorld.x) : uv.x;
    float row = floor(vWorld.y / .45);
    float w = .62 + .3 * hash12(vec2(row, 3.));
    float c = (along + hash12(vec2(row, 7.)) * w) / w;
    seed = hash12(vec2(floor(c) + sign(vWorld.x + vWorld.z) * 31., row));
    cell = vec2((fract(c) - .5) * w, (fract(vWorld.y / .45) - .5) * .45);
    e = vec2(w, .45) * .5 - abs(cell) - .006;
    uv = vec2(along, vWorld.y);
  }
  vec2 suv = uv * .5 + vec2(fract(seed * 17.31), fract(seed * 9.73));
  vec3 tex = texture(uStoneColor, suv).rgb;
  vec3 nm = texture(uStoneNormal, suv).xyz * 2. - 1.;
  float tone = dot(tex, vec3(.35, .5, .15));
  float rough = .92 - tone * .35;

  bool isBox = vKind < 3.5 || masonry;
  float relief = vKind == 0. || masonry ? 1.1 : .55;
  vec3 n = normalize(T * nm.x * relief + B * nm.y * relief + nl);
  float edge = 0.;
  if (isBox && vKind != 3.) {
    float chip = .012 + tone * .05;
    vec2 k = 1. - smoothstep(0., chip, e);
    n = normalize(n + (T * sign(cell.x) * k.x + B * sign(cell.y) * k.y) * .9);
    edge = max(k.x, k.y);
  }
  n = normalize(toWorld(n));

  vec3 big = texture(uNoise, vWorld * vec3(.045, .03, .045)).rgb;
  float streak = texture(uNoise, vec3(vWorld.x * .55, vWorld.y * .06, vWorld.z * .55)).r;
  vec3 alb = mix(vec3(.42, .30, .19), vec3(.66, .52, .36), smoothstep(.18, .62, tone)) * (.55 + tone * 1.1);
  alb *= .78 + .44 * fract(seed * 5.17);
  alb = mix(alb, alb * vec3(1.12, .86, .72), step(.8, fract(seed * 11.7)) * .8);
  if (vKind == 1.) alb = mix(alb, vec3(.70, .60, .46), .5);
  if (vKind == 2.) alb = mix(alb, vec3(.64, .53, .40), .45);
  if (vKind == 3.) alb *= .32;
  float vertical = 1. - step(.5, abs(geoN.y));
  float below = fract(vWorld.y / TIER_H);
  float grime = smoothstep(.42, .75, streak * .7 + big.g * .55) * vertical * (.35 + .65 * smoothstep(.1, 1., below));
  alb *= mix(vec3(1.), vec3(.40, .39, .38), grime * .85);
  alb *= .82 + .36 * smoothstep(.25, .75, big.r);
  float deep = smoothstep(9., 0., vWorld.y - uWater);
  alb = mix(alb, alb * vec3(.62, .70, .52), deep * smoothstep(.3, .7, big.b + vertical * .15) * .8);
  float wet = smoothstep(.45, .0, vWorld.y - uWater - big.g * .35);
  alb *= mix(1., .45, wet);
  rough = mix(clamp(rough * .9 + .1, 0., 1.), .22, wet);
  alb *= 1. + edge * (masonry ? -.45 : .22);

  if (vKind == 4.) {
    float blouse = step(1.17, vLocal.y) * step(-.06, vLocal.z) * step(-.03, vLocal.x);
    alb = mix(vec3(.52, .03, .03), vec3(.16, .015, .03), blouse);
    alb = mix(alb, vec3(.72, .42, .12), smoothstep(.012, .0, abs(vLocal.y - .06) - .022));
    n = geoN; rough = .8;
  }
  if (vKind == 5.) alb = mix(alb, vec3(.60, .33, .22), .22);
  if (vKind == 8.) { alb = vec3(.36, .19, .115); n = geoN; }
  if (vKind == 9.) { alb = vec3(.022, .016, .014); n = geoN; }
  if (vKind == 10.) {
    float c = fract(vSeed * 7.31);
    vec3 dress = c < .3 ? vec3(.78, .32, .05) : c < .48 ? vec3(.74, .68, .58) : c < .62 ? vec3(.42, .06, .05) : c < .74 ? vec3(.46, .13, .17) : c < .86 ? vec3(.72, .48, .08) : vec3(.14, .20, .24);
    float face = smoothstep(1.36, 1.4, vLocal.y);
    alb = mix(dress, fract(vSeed * 3.7) < .45 ? dress * .8 : mix(vec3(.30, .16, .1), vec3(.02), step(vLocal.z, .0) + step(1.56, vLocal.y)), face);
    n = geoN;
  }
  if (vKind == 11.) {
    float coat = texture(uNoise, vLocal * vec3(.9, .5, .9) + .3).r;
    float hair = texture(uNoise, vec3(vLocal.x * 9., vLocal.y * 2.6, vLocal.z * 9.)).g;
    alb = mix(vec3(.30, .17, .08), vec3(.50, .33, .19), smoothstep(.35, .65, coat)) * (.6 + .8 * hair);
    alb = mix(alb, vec3(.62, .55, .46), smoothstep(.05, .025, vLocal.y));
    alb *= mix(1., .12, smoothstep(.03, .015, distance(vLocal, vec3(-.072, .058, .22))));
    n = normalize(geoN + (hair - .5) * .5);
    rough = .9;
  }
  if (vKind == 6.) { alb = vec3(.30, .12, .065); n = geoN; }

  float ao = uMirror > .5 || dist > 60. ? 1. : contactAO(vWorld, geoN);
  if (vKind == 4. || vKind == 6. || vKind > 7.5) ao = .8;
  vec3 q = probeUv(vWorld + geoN * .9);
  vec3 amb = uSkyColor * uLightMix.x * sh(texture(uProbeSky, q), n);
  vec3 warm = vec3(.92, .66, .44);
  if (uSunColor.r > .001) {
    if (uLightMix.y > .001) amb += uSunColor * warm * uLightMix.y * sh(texture(uProbeMorning, q), n);
    if (uLightMix.z > .001) amb += uSunColor * warm * uLightMix.z * sh(texture(uProbeLate, q), n);
  }
  if (uLightMix.w > .0001) amb += uLampColor * vec3(1., .72, .5) * uLightMix.w * sh(texture(uProbeLamps, q), n);
  vec3 light = amb * ao;

  vec3 V = normalize(cameraPosition - vWorld);
  float ndl = clamp(dot(n, uSunDir), 0., 1.) * step(0., dot(geoN, uSunDir));
  float spec = 0.;
  if (ndl * uSunColor.r > .001) {
    float sh = sunShadow(vWorld, geoN);
    light += uSunColor * ndl * sh;
    vec3 H = normalize(V + uSunDir);
    spec = pow(clamp(dot(n, H), 0., 1.), mix(90., 8., rough)) * mix(.35, .03, rough) * sh * ndl;
  }

  if (uNameGain > .001) {
    vec3 L = normalize(uNamePos - vWorld);
    light += nameLight(vWorld) * uNameGain * (clamp(dot(n, L), 0., 1.) * .75 + .25) * (.55 + .45 * ao) * step(-.05, dot(geoN, L));
  }
  if (uIgnite > .01) {
    light += uLampColor * .085 * lampsNear(vWorld, n) * mix(1., ao, .4);
    vec3 v = uIgniteFrom - vWorld;
    float r2 = dot(v, v);
    light += uLampColor * (vKind == 4. || vKind == 8. || vKind == 9. ? .45 : 2.2) * clamp(dot(n, v) / sqrt(r2) * .85 + .15, 0., 1.) / (r2 + .12) * lampLit(uIgniteFrom - vec3(0., .12, 0.), 0.) * step(uWater, uIgniteFrom.y);
  }

  vec3 col = alb * light + uSunColor * spec;
  if (wet > .01) col += uSkyColor * uLightMix.x * wet * pow(1. - clamp(dot(n, V), 0., 1.), 4.) * .25 * texture(uProbeSky, q).w;
  if (vWorld.y < uWater) col *= exp(-(uWater - vWorld.y) * vec3(2.6, 1.3, 1.7) * 1.4);
  outColor = vec4(col, 1.);
}
`

export const HEIGHT_VERT = /* glsl */ `
precision highp float;
out float vY;
void main() {
  vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.);
  vY = w.y;
  gl_Position = vec4(w.x / 35., w.z / 35., -w.y / 50., 1.);
}
`

export const HEIGHT_FRAG = /* glsl */ `
precision highp float;
in float vY;
out vec4 outColor;
void main() { outColor = vec4(vY); }
`

export const DEPTH_VERT = /* glsl */ `
precision highp float;
uniform mat4 uShadowMat;
void main() { gl_Position = uShadowMat * modelMatrix * instanceMatrix * vec4(position, 1.); }
`

export const DEPTH_FRAG = /* glsl */ `
precision highp float;
out vec4 outColor;
void main() { outColor = vec4(1.); }
`
