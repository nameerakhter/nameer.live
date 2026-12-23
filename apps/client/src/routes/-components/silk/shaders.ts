const SURFACE = `
uniform highp sampler2D uPoints;
uniform vec2 uGrid;
vec4 basis(float t){
  float t2 = t*t, t3 = t2*t;
  return vec4(1.0-3.0*t+3.0*t2-t3, 4.0-6.0*t2+3.0*t3, 1.0+3.0*t+3.0*t2-3.0*t3, t3) / 6.0;
}
vec4 slope(float t){
  float t2 = t*t;
  return vec4(-1.0+2.0*t-t2, -4.0*t+3.0*t2, 1.0+2.0*t-3.0*t2, t2) * 0.5;
}
vec3 point(ivec2 p){
  ivec2 top = ivec2(uGrid) - 1;
  ivec2 q = clamp(p, ivec2(0), top);
  vec3 a = texelFetch(uPoints, q, 0).xyz;
  if (q != p) {
    ivec2 inward = clamp(2 * q - p, ivec2(0), top);
    a = 2.0 * a - texelFetch(uPoints, inward, 0).xyz;
  }
  return a;
}
void surface(vec2 uv, out vec3 at, out vec3 du, out vec3 dv){
  vec2 g = clamp(uv, 0.0, 1.0) * (uGrid - 1.0);
  vec2 cell = min(floor(g), uGrid - 2.0);
  vec2 f = g - cell;
  ivec2 base = ivec2(cell) - 1;
  vec4 bx = basis(f.x), by = basis(f.y), sx = slope(f.x), sy = slope(f.y);
  at = vec3(0.0); du = vec3(0.0); dv = vec3(0.0);
  for (int j = 0; j < 4; j++) {
    vec3 line = vec3(0.0), lineSlope = vec3(0.0);
    for (int i = 0; i < 4; i++) {
      vec3 p = point(base + ivec2(i, j));
      line += p * bx[i];
      lineSlope += p * sx[i];
    }
    at += line * by[j];
    du += lineSlope * by[j];
    dv += line * sy[j];
  }
}
`

const SHADOW = `
uniform sampler2D uShadow;
uniform mat4 uLightView;
float noise12(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float lit(vec3 at, float softness, float bias){
  vec4 s = uLightView * vec4(at, 1.0);
  vec3 q = s.xyz / s.w * 0.5 + 0.5;
  float turn = noise12(gl_FragCoord.xy) * 6.2831;
  float sum = 0.0;
  for (int i = 0; i < 16; i++) {
    float r = sqrt((float(i) + 0.5) / 16.0) * softness;
    float a = float(i) * 2.39996 + turn;
    float d = texture(uShadow, q.xy + vec2(cos(a), sin(a)) * r).r;
    sum += step(q.z - bias, d);
  }
  return sum / 16.0;
}
`

export const depthVertex = `
${SURFACE}
void main(){
  vec3 at, du, dv;
  surface(uv, at, du, dv);
  gl_Position = projectionMatrix * viewMatrix * vec4(at, 1.0);
}`

export const depthFragment = `
void main(){ gl_FragColor = vec4(1.0); }`

export const wallVertex = `
varying vec3 vAt;
varying vec2 vScreen;
void main(){
  vec4 w = modelMatrix * vec4(position, 1.0);
  vAt = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
  vScreen = gl_Position.xy / gl_Position.w;
}`

export const wallFragment = `
${SHADOW}
uniform vec3 uWall;
varying vec3 vAt;
varying vec2 vScreen;
void main(){
  float light = lit(vAt, 0.035, 0.002);
  vec3 c = uWall * (1.06 - 0.26 * length(vScreen - vec2(-0.5, 0.6)));
  c *= mix(vec3(0.42, 0.36, 0.44), vec3(1.0), light);
  c += (noise12(gl_FragCoord.xy) - 0.5) * 0.014;
  gl_FragColor = vec4(c, 1.0);
}`

export const silkVertex = `
${SURFACE}
varying vec2 vUv;
void main(){
  vec3 at, du, dv;
  surface(uv, at, du, dv);
  vUv = uv;
  gl_Position = projectionMatrix * viewMatrix * vec4(at, 1.0);
}`

export const silkFragment = `
precision highp float;
${SURFACE}
${SHADOW}
struct Side { vec3 ground; vec3 ink; vec4 frameA; vec4 frameB; float wave; float hasA; float hasB; };
uniform Side uFront;
uniform Side uBack;
uniform sampler2D uFrontType;
uniform sampler2D uFrontA;
uniform sampler2D uFrontB;
uniform sampler2D uBackType;
uniform sampler2D uBackA;
uniform sampler2D uBackB;
uniform vec3 uEye;
uniform float uVisible;
varying vec2 vUv;

vec4 picture(sampler2D map, vec4 frame, vec2 p, float on){
  vec2 q = (p - frame.xy) / frame.zw;
  vec2 e = fwidth(p) / frame.zw;
  vec2 inside = smoothstep(vec2(0.0), e, q) * smoothstep(vec2(0.0), e, 1.0 - q);
  vec4 seen = texture(map, q);
  return vec4(seen.rgb, seen.a * inside.x * inside.y * on);
}

vec3 dye(Side side, sampler2D type, sampler2D mapA, sampler2D mapB, vec2 p, out float gloss, out float shown){
  float letter = texture(type, p).r;
  float edge = p.x + p.y * 0.16 - side.wave * 1.36 + 0.1;
  float passed = smoothstep(0.012, -0.012, edge);
  vec4 a = picture(mapA, side.frameA, p, side.hasA);
  vec4 b = picture(mapB, side.frameB, p, side.hasB);
  vec4 seen = mix(a, b, passed);
  float quiet = mix(side.hasA, side.hasB, passed);
  vec3 whisper = mix(side.ground, side.ink, 0.1);
  vec3 c = mix(side.ground, mix(side.ink, whisper, quiet), letter);
  gloss = mix(1.0, mix(0.55, 1.5, quiet), letter);
  gloss = mix(gloss, 0.34, seen.a);
  shown = seen.a;
  return mix(c, seen.rgb, seen.a);
}

void main(){
  vec3 at, du, dv;
  surface(vUv, at, du, dv);
  vec3 n = normalize(cross(dv, du));
  vec3 eye = normalize(uEye - at);
  bool front = !gl_FrontFacing;
  if (!front) n = -n;
  n = normalize(n + eye * max(0.0, 0.04 - dot(n, eye)));

  vec2 p = front ? vUv : vec2(1.0 - vUv.x, vUv.y);
  p = (p - 0.5) / uVisible + 0.5;
  float gloss, shown;
  vec3 c = front
    ? dye(uFront, uFrontType, uFrontA, uFrontB, p, gloss, shown)
    : dye(uBack, uBackType, uBackA, uBackB, p, gloss, shown);

  vec2 thread = vUv * vec2(1500.0, 1000.0);
  float fine = clamp(1.4 - length(fwidth(thread)) * 0.7, 0.0, 1.0);
  float weave = sin(thread.x * 3.14159) * sin(thread.y * 3.14159) * fine;
  vec3 warp = normalize(dv);
  vec3 weft = normalize(du);
  n = normalize(n + (weft * sin(thread.x * 6.283) + warp * sin(thread.y * 6.283)) * 0.03 * fine);

  vec3 key = normalize(vec3(-0.62, 0.55, 0.78));
  vec3 fill = normalize(vec3(0.8, -0.1, 0.55));
  float shade = lit(at + n * 0.012, 0.012, 0.0035);
  float facing = dot(n, key);
  float wrap = clamp((facing + 0.25) / 1.25, 0.0, 1.0);
  float diffuse = wrap * mix(0.35, 1.0, shade);
  vec3 h = normalize(key + eye);
  float along = dot(warp, h);
  float satin = pow(max(0.0, 1.0 - along * along), 34.0) * pow(max(dot(n, h), 0.0), 7.0);
  float broad = pow(max(dot(n, h), 0.0), 9.0);
  vec3 h2 = normalize(fill + eye);
  float second = pow(max(dot(n, h2), 0.0), 16.0);
  float grazing = pow(1.0 - max(dot(n, eye), 0.0), 3.0);

  vec3 deep = c * c * vec3(0.78, 0.66, 0.82);
  vec3 color = mix(deep * 0.55, c, clamp(diffuse * 1.22, 0.0, 1.0));
  vec3 tint = mix(c, vec3(1.0, 0.96, 0.9), 0.42);
  float calm = mix(1.0, 0.45, smoothstep(0.55, 0.9, dot(c, vec3(0.3, 0.59, 0.11))));
  gloss *= calm;
  color += tint * gloss * shade * (satin * 0.3 + broad * 0.13);
  color += tint * gloss * second * 0.1;
  color += c * grazing * gloss * 0.45;
  color = mix(color, c * mix(0.6, 1.02, clamp(diffuse * 1.5, 0.0, 1.0)), shown * 0.72);
  color *= 1.0 + weave * 0.05;
  gl_FragColor = vec4(color, 1.0);
}`
