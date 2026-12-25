import * as THREE from 'three'

import { NOISE_GLSL } from '../../../../-components/story/ink-material'

const INK = 0x231545
const SHADE = 0x9a8fd4

const paperVertex = `
attribute vec3 face; varying vec2 vUv; varying vec3 vFace; varying vec3 vNormalW;
void main(){ vUv=uv; vFace=face; vNormalW=normalize(mat3(modelMatrix)*normal);
 gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.); }`

const paperFragment = `
precision highp float; varying vec2 vUv; varying vec3 vFace; varying vec3 vNormalW;
uniform sampler2D uInside,uFace; uniform vec3 uPaper,uShade,uInk,uLight; uniform vec2 uSize;
uniform float uCreaseX[8],uCreaseY[8],uHeldX[8],uHeldY[8]; uniform float uBoil,uPixel;
${NOISE_GLSL}
float stroke(float v,float px){ float w=fwidth(v); float d=abs(fract(v)-.5)/max(w,1e-5); return 1.-smoothstep(px*.5,px*.5+1.,d); }
float covered(float at,float crease[8],float held[8],float size,float wave){ float s=0.;
 for(int i=0;i<8;i++){ float reach=held[i]*size*.2+wave*held[i]; float d=abs(at-crease[i])*size;
  if(held[i]>.02) s=max(s,1.-smoothstep(reach-1.5,reach+1.5,d)); } return s; }
void main(){
 bool front=gl_FrontFacing; vec3 n=normalize(vNormalW)*(front?1.:-1.); vec2 at=vUv*uSize;
 vec3 base;
 if(front) base=texture2D(uInside,vUv).rgb;
 else if(vFace.z>.5) base=texture2D(uFace,vFace.xy).rgb;
 else { vec2 q=at/26.; float row=floor(q.y); float tick=step(.32,fract(q.x*.5+row*.5))*step(fract(q.x*.5+row*.5),.68);
  float line=stroke(q.y+.18*sin(q.x*2.4),1.3*uPixel); base=mix(uPaper,uPaper*uShade,line*tick); }
 float wobble=vfbm(at*.012)-.5;
 float lit=dot(n,uLight)+wobble*.05; float w=fwidth(lit)+.004;
 float dark=1.-smoothstep(.6-w,.6+w,lit);
 float under=front?max(covered(vUv.x,uCreaseX,uHeldX,uSize.x,wobble*40.),covered(1.-vUv.y,uCreaseY,uHeldY,uSize.y,wobble*40.)):0.;
 float shade=max(dark,under);
 vec3 col=mix(base,base*uShade,shade);
 float hatch=stroke((at.x*.8+at.y)*.085+vnoise(at*.03+uBoil*3.)*.5,1.2*uPixel)*smoothstep(.34,.5,vnoise(at*.022+uBoil));
 col=mix(col,uInk,hatch*dark*smoothstep(.6,.25,lit)*.5);
 gl_FragColor=vec4(col,1.);
}`

export function paperMaterial(paper: number) {
  return new THREE.ShaderMaterial({
    vertexShader: paperVertex,
    fragmentShader: paperFragment,
    side: THREE.DoubleSide,
    uniforms: {
      uInside: { value: null as THREE.Texture | null },
      uFace: { value: null as THREE.Texture | null },
      uPaper: { value: new THREE.Color(paper) },
      uShade: { value: new THREE.Color(SHADE) },
      uInk: { value: new THREE.Color(INK) },
      uLight: { value: new THREE.Vector3(-0.42, 0.44, 0.8).normalize() },
      uSize: { value: new THREE.Vector2(1, 1) },
      uCreaseX: { value: new Float32Array(8) },
      uCreaseY: { value: new Float32Array(8) },
      uHeldX: { value: new Float32Array(8) },
      uHeldY: { value: new Float32Array(8) },
      uBoil: { value: 0 },
      uPixel: { value: 1 },
    },
  })
}

export function lineMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    side: THREE.DoubleSide,
    vertexShader:
      'attribute float strength; varying float vStrength; void main(){ vStrength=strength; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }',
    fragmentShader:
      'uniform vec3 uInk; varying float vStrength; void main(){ gl_FragColor=vec4(uInk*vStrength,vStrength); }',
    premultipliedAlpha: true,
    uniforms: { uInk: { value: new THREE.Color(INK) } },
  })
}

export function shadowMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    side: THREE.DoubleSide,
    premultipliedAlpha: true,
    depthFunc: THREE.LessDepth,
    vertexShader: `uniform float uTable; uniform vec2 uLean; void main(){ vec4 w=modelMatrix*vec4(position,1.);
 float h=max(0.,w.z-uTable); w.xy+=uLean*h; w.z=uTable; vec4 p=projectionMatrix*viewMatrix*w; p.z=.9999*p.w; gl_Position=p; }`,
    fragmentShader:
      'uniform vec3 uInk; uniform float uAlpha; void main(){ gl_FragColor=vec4(uInk*uAlpha,uAlpha); }',
    uniforms: {
      uInk: { value: new THREE.Color(INK) },
      uTable: { value: 0 },
      uLean: { value: new THREE.Vector2(0.16, -0.2) },
      uAlpha: { value: 0.4 },
    },
  })
}
