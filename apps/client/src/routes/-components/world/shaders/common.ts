import {
  ARCADE,
  BASE,
  FLIGHT_DEPTH,
  LEDGE,
  PITCH,
  PROBE,
  RIM,
  TIER_H,
  TIERS,
  TOP,
} from '../layout'

export const f = (n: number) => (Number.isInteger(n) ? n.toFixed(1) : String(n))

export const COMMON = /* glsl */ `
precision highp float;
precision highp sampler3D;
#define PI 3.14159265
const float TOP = ${f(TOP)};
const float RIM = ${f(RIM)};
const float ARCADE = ${f(ARCADE)};
const float TIER_H = ${f(TIER_H)};
const float LEDGE = ${f(LEDGE)};
const float BASE = ${f(BASE)};
const float PITCH = ${f(PITCH)};
const float FLIGHT_DEPTH = ${f(FLIGHT_DEPTH)};

uniform float uTime;
uniform float uWater;
uniform vec2 uCrawl;
uniform vec4 uQuery;
uniform vec2 uRoute;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uSkyColor;
uniform vec3 uLampColor;
uniform vec4 uLightMix;
uniform sampler3D uProbeSky;
uniform sampler3D uProbeMorning;
uniform sampler3D uProbeLate;
uniform sampler3D uProbeLamps;
uniform sampler3D uNoise;
uniform sampler2D uShadow;
uniform mat4 uShadowMat;
uniform float uShadowTexel;
uniform sampler2D uName;
uniform mat4 uNameMat;
uniform vec3 uNamePos;
uniform float uNameGain;
uniform float uIgnite;
uniform vec3 uIgniteFrom;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * .1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }

vec3 probeUv(vec3 p) {
  return vec3(p.x / ${f(PROBE.half * 2)} + .5, (p.y - ${f(PROBE.y0)}) / ${f(PROBE.y1 - PROBE.y0)}, p.z / ${f(PROBE.half * 2)} + .5);
}
float sh(vec4 s, vec3 n) { return max(0., s.w + 2. * dot(s.xyz, n)); }

vec3 nameLight(vec3 p) {
  vec4 q = uNameMat * vec4(p, 1.);
  if (q.w <= 0.) return vec3(0.);
  vec2 uv = q.xy / q.w * .5 + .5;
  if (uv.x < 0. || uv.y < 0. || uv.x > 1. || uv.y > 1.) return vec3(0.);
  return texture(uName, uv).rgb * vec3(1., .66, .30);
}
vec3 roller(int i) {
  float a = float(i) * 2. * PI / 9. + uTime * .16;
  float beat = i == 0 ? .35 + .65 * step(.35, fract(sin(floor(uTime * 9.)) * 43758.5)) : 1.;
  return vec3(cos(a) * 2.6, sin(a) * 2.6, beat);
}
float routeAt(vec2 p, vec2 a, vec2 b, float from, float to) {
  vec2 d = b - a;
  float k = clamp(dot(p - a, d) / dot(d, d), 0., 1.);
  return distance(p, a + d * k) < .32 ? mix(from, to, k) : 9.;
}
float lampLit(vec3 p, float h) {
  float on = smoothstep(0., 1.6, uIgnite - distance(p, uIgniteFrom) - h * 5.);
  if (on <= 0. || uCrawl.y + uQuery.w + uRoute.y < .001) return on;
  float d = max(abs(p.x), abs(p.z));
  float north = step(.5, d + p.z < .01 ? 1. : 0.) * step(d, RIM);
  float tier = floor((p.y - .01) / TIER_H);
  float m = round(p.x / PITCH);
  if (uCrawl.y > 0.) {
    float at = (${f(TIERS)} - tier - 1.) + p.x / (RIM * 2.) + .5;
    float gap = uCrawl.x - at;
    float head = smoothstep(.42, .0, abs(gap - .2));
    float source = step(.86, hash12(vec2(m * 7.3 + 41., tier * 3.7 + 5.))) * smoothstep(.0, .3, gap);
    on *= mix(1., max(head, source) * north, uCrawl.y);
  }
  if (uQuery.w > 0.) {
    vec2 c = vec2(m * PITCH, (tier + .5) * TIER_H);
    float near = smoothstep(6., 3., distance(c, uQuery.xy) + hash12(c) * .8);
    on *= mix(1., near * north, uQuery.w);
  }
  if (uRoute.y > 0.) {
    vec2 q = vec2(p.x, p.y);
    float at = min(min(routeAt(q, vec2(-1.9, 2.5), vec2(0., 4.5), 0., .33), routeAt(q, vec2(2.2, 4.75), vec2(4.1, 6.75), .33, .66)),
      routeAt(q, vec2(6.3, 7.), vec2(8.2, 9.), .66, 1.));
    float first = step(distance(p, vec3(uIgniteFrom.x, uIgniteFrom.y - .12, uIgniteFrom.z)), .3);
    on *= mix(1., max(first, smoothstep(0., .06, uRoute.x * 1.06 - at) * north), uRoute.y);
  }
  return on;
}
`
