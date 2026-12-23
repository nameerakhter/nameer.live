import * as THREE from 'three'

export type Surface = {
  color?: number
  second?: number
  id?: number
  hatch?: number
  detail?: 'none' | 'rock' | 'ground' | 'snow' | 'leaf' | 'water' | 'wall'
  detailScale?: number
  flat?: boolean
  map?: THREE.Texture
  side?: THREE.Side
  sway?: number
  fog?: number
  whole?: boolean
  fine?: boolean
  shadeless?: boolean
}

export const shared = {
  uTime: { value: 0 },
  uBoil: { value: 0 },
  uLight: { value: new THREE.Vector3(0.5, 0.7, 0.4).normalize() },
  uShade: { value: new THREE.Color(0x8f86c8) },
  uInk: { value: new THREE.Color(0x1d1a3a) },
  uFogColor: { value: new THREE.Color(0xffd9b0) },
  uFog: { value: new THREE.Vector3(60, 900, 0.9) },
  uShadowMap: { value: null as THREE.Texture | null },
  uShadowMatrix: { value: new THREE.Matrix4() },
  uShadowOn: { value: 1 },
  uPixel: { value: 1 },
}

const DETAIL = {
  none: 0,
  rock: 1,
  ground: 2,
  snow: 3,
  leaf: 4,
  water: 5,
  wall: 6,
}

export const NOISE_GLSL = `
float hash1(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float vnoise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(hash1(i),hash1(i+vec2(1,0)),f.x),mix(hash1(i+vec2(0,1)),hash1(i+vec2(1,1)),f.x),f.y); }
float vfbm(vec2 p){ return vnoise(p)*.55+vnoise(p*2.1+7.3)*.3+vnoise(p*4.3+3.1)*.15; }
`

const vertex = `
attribute vec3 tint;
attribute float part;
attribute float mask;
uniform float uSway,uPartStep;
#ifdef HAS_BANK
attribute vec4 bank; varying float vFlat;
#endif
uniform float uTime;
varying vec3 vWorld; varying vec3 vNormalW; varying vec3 vTint; varying float vDepth; varying float vMask; varying vec2 vUv2;
flat varying float vPart;
varying vec3 vNormalV;
void main(){
  vec4 p=vec4(position,1.); vec3 n=normal;
  vPart=0.;
  #ifdef USE_INSTANCING
    mat3 m=mat3(instanceMatrix);
    n/=vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]));
    n=m*n; p=instanceMatrix*p;
    vPart=mod(float(gl_InstanceID)*uPartStep,97.);
  #endif
  #ifdef HAS_TINT
    vTint=tint; vPart+=part;
  #else
    vTint=vec3(1.);
  #endif
  #ifdef USE_INSTANCING_COLOR
    vTint*=instanceColor;
  #endif
  #ifdef HAS_MASK
    vMask=mask;
  #else
    vMask=0.;
  #endif
  vec4 w=modelMatrix*p;
  float s=uSway*sin(uTime*1.7+w.x*.35+w.z*.27)*max(position.y,0.);
  w.x+=s; w.z+=s*.4;
  vWorld=w.xyz; vNormalW=normalize(mat3(modelMatrix)*n); vUv2=uv;
  vNormalV=normalize(mat3(viewMatrix)*vNormalW);
  #ifdef HAS_BANK
    vPart=mod(bank.w,97.); vec4 bw=modelMatrix*vec4(bank.xyz,1.); vFlat=-(viewMatrix*bw).z;
    vec3 off=w.xyz-bw.xyz; vNormalW=normalize(vNormalW*.75+normalize(off*vec3(.35,1.5,1.)+vec3(0.,.1,0.))*.8);
  #endif
  vec4 v=viewMatrix*w; vDepth=-v.z; gl_Position=projectionMatrix*v;
}`

const fragment = `
precision highp float;
layout(location=0) out vec4 oColor; layout(location=1) out vec4 oData;
uniform vec3 uColor,uSecond,uLight,uShade,uInk,uFogColor,uFog; uniform float uReceive,uId,uHatch,uFlat,uDetailScale,uTime,uShadowOn,uPixel,uFogAmount; uniform int uDetail;
uniform sampler2D uShadowMap,uMap; uniform mat4 uShadowMatrix;
varying vec3 vWorld,vNormalW,vTint,vNormalV; varying float vDepth,vMask; varying vec2 vUv2; flat varying float vPart;
#ifdef HAS_BANK
varying float vFlat;
#endif
${NOISE_GLSL}
float strokeW(float v,float px,float w,float far){ float d=abs(fract(v-.5)-.5)/max(w,1e-5); return (1.-smoothstep(px*.5,px*.5+.9,d))*smoothstep(far,far*.4,w); }
float stroke(float v,float px){ float w=fwidth(v); float d=abs(fract(v-.5)-.5)/max(w,1e-5); return (1.-smoothstep(px*.5,px*.5+.9,d))*smoothstep(.42,.18,w); }
float shadow(vec3 n){
  vec3 j=(vec3(vfbm(vWorld.xz*1.3),vfbm(vWorld.xy*1.3+5.),vfbm(vWorld.yz*1.3+9.))-.5)*.07;
  vec4 s=uShadowMatrix*vec4(vWorld+n*.06+j,1.); vec3 q=s.xyz*.5+.5;
  if(uShadowOn*uReceive<.5||any(lessThan(q,vec3(0.)))||any(greaterThan(q,vec3(1.)))) return 1.;
  vec2 o=vec2(.75/2048.); float z=q.z-.0012; float a=0.;
  a+=step(z,texture2D(uShadowMap,q.xy+o).r)+step(z,texture2D(uShadowMap,q.xy-o).r)+step(z,texture2D(uShadowMap,q.xy+vec2(o.x,-o.y)).r)+step(z,texture2D(uShadowMap,q.xy+vec2(-o.x,o.y)).r);
  return a*.25;
}
float ticks(vec2 p,float density){
  vec2 c=floor(p),f=fract(p); float r=hash1(c); if(r>density) return 0.;
  float a=hash1(c+3.7)*.9-.2; vec2 o=vec2(hash1(c+1.3),hash1(c+8.1))*.5+.25; vec2 q=f-o;
  q=mat2(cos(a),-sin(a),sin(a),cos(a))*q; float l=.06+.16*hash1(c+5.5);
  q.x-=clamp(q.x,-l,l); float d=length(q); float w=max(fwidth(p.x),fwidth(p.y));
  return (1.-smoothstep(.6,1.5,d/max(w,1e-5)))*smoothstep(.12,.05,w);
}
void main(){
  vec3 n=normalize(vNormalW); vec3 nv=normalize(vNormalV); if(!gl_FrontFacing){n=-n; nv=-nv;}
  vec3 base=uColor*vTint; float id=uId+vPart; float ink=0.;
  #ifdef HAS_MAP
    vec4 t=texture2D(uMap,vUv2); if(t.a<.5) discard; base*=t.rgb;
  #endif
  #ifdef HAS_MASK
    float edge=vMask+(vfbm(vWorld.xz*.6/uDetailScale+vWorld.y*.25/uDetailScale)-.5)*.5;
    if(edge>.5){ base=uSecond; id+=3.; }
  #endif
  float scale=uDetailScale;
  float lod=exp2(floor(log2(max(vDepth,1.)*.09/scale)+.5))*scale;
  vec3 w=vWorld/lod;
  if(uDetail==1){

    float fall=atan(n.z,n.x)*5.+vfbm(w.xz*.6)*1.4; float g2=smoothstep(.47,.56,vfbm(w.zx*.42+w.y*.35));
    ink=max(ink,strokeW(fall,1.25*uPixel,fwidth(fall),.13)*g2*smoothstep(.93,.8,n.y));
    ink=max(ink,ticks(w.xz*1.1,.35)*smoothstep(.6,.8,n.y));
  }
  if(uDetail==2){ ink=max(ink,ticks(w.xz*.9,.4)*smoothstep(.45,.6,vfbm(w.xz*.23))); ink=max(ink,ticks(w.xz*vec2(.5,.9)+31.,.4)); }
  if(uDetail==3){ float g=smoothstep(.55,.62,vfbm(w.xz*.4+w.y*.3)); ink=max(ink,stroke(dot(w,vec3(.5,.9,.3))*.8+vfbm(w.xz*.5)*3.,1.*uPixel)*g*.8*smoothstep(.95,.7,n.y)); }
  if(uDetail==4){ vec2 q=vec2(w.x+w.z*.6,w.y*1.2); ink=max(ink,ticks(q*2.2,.55)); }
  if(uDetail==5){
    float flow=vWorld.z*.55/scale+vfbm(vWorld.xz*.16/scale)*3.5; float g=smoothstep(.5,.56,vfbm(vec2(vWorld.x*.09-uTime*.22,vWorld.z*.5)/scale));
    ink=max(ink,stroke(flow,1.2*uPixel)*g*.75); if(vfbm(vec2(vWorld.x*.16-uTime*.3,vWorld.z*.9)/scale)>.7) base=uSecond;
  }
  if(uDetail==6){ vec2 q=vec2(abs(n.x)>.6?w.z:w.x,w.y); ink=max(ink,ticks(q*1.4,.2)); }
  float lit=dot(n,uLight); float s=lit>0.?shadow(n):0.; float tone=min(lit,s);
  vec3 col=base;
  if(uFlat<.5){
    float brush=(vfbm(vWorld.xz*.4/scale+vWorld.y*.3/scale)-.5)*.09;
    float edge2=lit+brush*1.6-.06; float ew=fwidth(edge2)+1e-4; float shadeK=1.-smoothstep(-ew,ew,edge2)*smoothstep(.3,.7,s); bool dark=shadeK>.5;
    vec3 shade=base*uShade;
    col=mix(base*(1.+brush*.5),shade,shadeK);
    if(!dark&&lit>.86) col=mix(col,vec3(1.),.10);
    if(uHatch>0.){
      vec3 h=normalize(vec3(.62,.55,-.56));
      float line=dot(w,h)*2.6+vfbm(w.xz*.7)*.35;
      float band=smoothstep(.34,.08,lit)*step(.5,s)*(dark?0.:1.);
      float broken=smoothstep(.3,.45,vfbm(w.zy*1.7+w.x));
      ink=max(ink,stroke(line,1.15*uPixel)*band*broken*uHatch);
      if(dark){ float deep=smoothstep(-.05,-.5,lit); ink=max(ink,stroke(line*1.1,1.1*uPixel)*deep*broken*uHatch*.55); }
    }
  }
  float fog=smoothstep(uFog.x,uFog.y,vDepth); fog=floor(fog*14.+hash1(vec2(id,3.))*.0)/14.*uFog.z*uFogAmount;
  vec3 inkCol=mix(uInk,uFogColor,fog*.8);
  col=mix(col,uFogColor,fog); col=mix(col,inkCol,ink);
  oColor=vec4(col,fog); oData=vec4(nv.xy,vDepth,id+1.);
  #ifdef HAS_BANK
    oData=vec4(0.,0.,vFlat,id+1.);
  #endif
}`

let nextId = 10

export function inkMaterial(surface: Surface = {}) {
  const defines: Record<string, string> = {}
  if (surface.map) defines.HAS_MAP = ''
  const id = surface.fine
    ? 1802
    : (surface.id ?? (nextId = (nextId + 103) % 1700))
  return new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    vertexShader: vertex,
    fragmentShader: fragment,
    side: surface.side ?? THREE.FrontSide,
    defines,
    uniforms: {
      ...shared,
      uColor: { value: new THREE.Color(surface.color ?? 0xffffff) },
      uSecond: { value: new THREE.Color(surface.second ?? 0xffffff) },
      uId: { value: id },
      uHatch: { value: surface.hatch ?? 0.8 },
      uFlat: { value: surface.flat ? 1 : 0 },
      uDetail: { value: DETAIL[surface.detail ?? 'none'] },
      uDetailScale: { value: surface.detailScale ?? 1 },
      uMap: { value: surface.map ?? null },
      uSway: { value: surface.sway ?? 0 },
      uPartStep: { value: surface.whole ? 0 : 7 },
      uReceive: { value: surface.shadeless ? 0 : 1 },
      uFogAmount: { value: surface.fog ?? 1 },
    },
  })
}

export function inkMesh(geometry: THREE.BufferGeometry, surface: Surface = {}) {
  const material = inkMaterial(surface)
  if (geometry.getAttribute('tint')) material.defines.HAS_TINT = ''
  if (geometry.getAttribute('mask')) material.defines.HAS_MASK = ''
  return new THREE.Mesh(geometry, material)
}

export function inkInstances(
  geometry: THREE.BufferGeometry,
  matrices: readonly THREE.Matrix4[],
  surface: Surface = {},
  colors?: readonly number[],
) {
  const material = inkMaterial(surface)
  if (geometry.getAttribute('tint')) material.defines.HAS_TINT = ''
  if (geometry.getAttribute('bank')) material.defines.HAS_BANK = ''
  const mesh = new THREE.InstancedMesh(geometry, material, matrices.length)
  const color = new THREE.Color()
  matrices.forEach((matrix, i) => {
    mesh.setMatrixAt(i, matrix)
    if (colors) mesh.setColorAt(i, color.setHex(colors[i % colors.length]))
  })
  mesh.frustumCulled = false
  return mesh
}
