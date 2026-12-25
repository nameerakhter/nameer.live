import * as THREE from 'three'

import { NOISE_GLSL, shared } from './ink-material'
import type { Shot } from './types'

const quadVertex =
  'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }'

const edgeFragment = `
precision highp float; varying vec2 vUv; uniform sampler2D tData; uniform vec2 uTexel; uniform float uFar;
void main(){
  vec4 c=texture2D(tData,vUv);
  vec4 n=texture2D(tData,vUv+vec2(0,uTexel.y)),s=texture2D(tData,vUv-vec2(0,uTexel.y));
  vec4 e=texture2D(tData,vUv+vec2(uTexel.x,0)),w=texture2D(tData,vUv-vec2(uTexel.x,0));
  float zc=min(min(c.z,min(n.z,s.z)),min(e.z,w.z));
  float dd=max(abs(n.z+s.z-2.*c.z),abs(e.z+w.z-2.*c.z))/max(zc,.01);
  float id=max(max(abs(n.w-c.w),abs(s.w-c.w)),max(abs(e.w-c.w),abs(w.w-c.w)));
  float nd=max(max(length(n.xy-c.xy),length(s.xy-c.xy)),max(length(e.xy-c.xy),length(w.xy-c.xy)));
  float k=0.;
  if(nd>.42) k=.5;
  if(id>.5) k=.72;
  if(dd>.035) k=max(k,.62+.38*smoothstep(.03,.35,dd));
  float top=max(c.w,max(max(n.w,s.w),max(e.w,w.w)));
  if(top>1800.) k*=mix(.7,.1,smoothstep(5.,17.,zc)); else if(top>1700.) k=dd>.2?.66:min(k,.4);
  gl_FragColor=vec4(k*mix(1.,.5,smoothstep(uFar*.15,uFar,zc)),0.,0.,1.);
}`

const inkFragment = `
precision highp float; varying vec2 vUv;
uniform sampler2D tColor,tData,tEdge; uniform vec2 uTexel; uniform float uWidth,uBoil,uAspect,uGrain;
uniform vec3 uInk,uFogColor,uSkyTop,uSkyMid,uSkyLow,uSun; uniform vec3 uSunPos; uniform float uHorizon,uRain,uTime;
uniform vec4 uWipe; uniform float uWipeSide; uniform vec3 uGutter;
${NOISE_GLSL}
void main(){
  vec2 px=vUv/uTexel; vec2 sp=vec2(vUv.x*uAspect,vUv.y);
  float side=dot(vUv-uWipe.xy,uWipe.zw)*uWipeSide;
  vec2 g=vec2(vUv.x*uAspect,vUv.y); float gap=(side+ (vnoise(g*7.+uBoil)-.5)*.003);
  if(uWipeSide!=0.&&gap<.0){ discard; }
  vec4 col=texture2D(tColor,vUv);
  float depth=texture2D(tData,vUv).z;
  vec3 paint=col.rgb;
  if(depth<=0.){
    float y=vUv.y+(vfbm(sp*vec2(2.2,6.))-.5)*.05;
    float t=(y-uHorizon)/(1.-uHorizon); float q=floor(clamp(t,0.,1.)*9.)/9.; t=mix(t,q,.55);
    paint=t<.45?mix(uSkyLow,uSkyMid,smoothstep(0.,.45,t)):mix(uSkyMid,uSkyTop,smoothstep(.45,1.,t));
    float d=length(sp-vec2(uSunPos.x*uAspect,uSunPos.y))-uSunPos.z;
    d+=(vnoise(sp*22.+uBoil)-.5)*.002;
    if(uSunPos.z>0.){ if(d<0.) paint=uSun; float l=abs(d)/uTexel.y; paint=mix(uInk,paint,smoothstep(uWidth*.6,uWidth*.6+1.2,l)); }
  }
  vec2 wob=vec2(vnoise(sp*46.+uBoil*17.),vnoise(sp*46.+uBoil*31.+40.))-.5;
  vec2 slow=vec2(vnoise(sp*9.+uBoil*3.),vnoise(sp*9.+77.+uBoil*5.))-.5;
  vec2 p=px+wob*uWidth*.7+slow*uWidth*2.;
  float press=.62+.75*vnoise(sp*17.+uBoil*2.);
  float ink=0.;
  float R=uWidth*1.35;
  float e0=texture2D(tEdge,p*uTexel).r; ink=min(1.,e0*2.4);
  for(int i=0;i<20;i++){
    float fi=float(i); float r=sqrt((fi+.6)/20.)*R; float a=fi*2.39996;
    float k=texture2D(tEdge,(p+vec2(cos(a),sin(a))*r)*uTexel).r;
    if(k>0.) ink=max(ink,1.-smoothstep(uWidth*k*press-.55,uWidth*k*press+.55,r));
  }
  vec3 inkCol=mix(uInk,uFogColor,col.a*.75);
  paint=mix(paint,inkCol,ink*.96);
  if(uRain>0.){
    vec2 q=mat2(.97,-.24,.24,.97)*sp; float layer=0.;
    for(int i=0;i<3;i++){ float f=float(i); vec2 c=q*vec2(26.+f*17.,2.2+f*.7); c.y+=uTime*(5.+f*1.6)+hash1(vec2(floor(c.x),f))*9.; vec2 id=floor(c);
      float w=abs(fract(c.x)-.5)/(26.+f*17.)/uTexel.y; float l=step(hash1(id+f*9.),.2)*step(fract(c.y),.5); layer=max(layer,l*(1.-smoothstep(.5,1.6,w))*(.9-f*.22)); }
    paint=mix(paint,vec3(.9,.97,1.),layer*uRain);
  }
  float grain=(hash1(floor(px/1.5))-.5)*.035+(vfbm(sp*vec2(120.,140.))-.5)*.05+(vfbm(sp*3.)-.5)*.03;
  paint*=1.+grain*uGrain;
  if(uWipeSide!=0.){ float b=gap/uTexel.y/uAspect; float line=uWidth*2.2; if(uWipeSide>0.){ if(gap<.011) paint=uGutter; else if(gap<.0145) paint=uInk; } else if(gap<.0035) paint=uInk; }
  gl_FragColor=vec4(paint,1.);
}`

export type Wipe = { shot: Shot; amount: number; angle: number }

export class Stage {
  readonly renderer: THREE.WebGLRenderer
  private readonly target: THREE.WebGLRenderTarget
  private readonly edgeTarget: THREE.WebGLRenderTarget
  private readonly shadowTarget: THREE.WebGLRenderTarget
  private readonly sun = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 200)
  private readonly depthMaterial = new THREE.MeshBasicMaterial({
    colorWrite: false,
    side: THREE.DoubleSide,
  })
  private readonly quad: THREE.Mesh
  private readonly quadCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  private readonly edge: THREE.ShaderMaterial
  private readonly ink: THREE.ShaderMaterial
  width = 1
  height = 1
  ratio = 1
  private line = 2

  constructor(canvas: HTMLCanvasElement) {
    THREE.ColorManagement.enabled = false
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      powerPreference: 'high-performance',
    })
    this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace
    this.renderer.autoClear = false
    this.target = new THREE.WebGLRenderTarget(1, 1, {
      count: 2,
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
    })
    this.target.textures[1].type = THREE.HalfFloatType
    this.edgeTarget = new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false })
    this.shadowTarget = new THREE.WebGLRenderTarget(2048, 2048)
    this.shadowTarget.depthTexture = new THREE.DepthTexture(
      2048,
      2048,
      THREE.UnsignedIntType,
    )
    this.edge = new THREE.ShaderMaterial({
      vertexShader: quadVertex,
      fragmentShader: edgeFragment,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        tData: { value: this.target.textures[1] },
        uTexel: { value: new THREE.Vector2() },
        uFar: { value: 900 },
      },
    })
    this.ink = new THREE.ShaderMaterial({
      vertexShader: quadVertex,
      fragmentShader: inkFragment,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        tColor: { value: this.target.textures[0] },
        tData: { value: this.target.textures[1] },
        tEdge: { value: this.edgeTarget.texture },
        uTexel: { value: new THREE.Vector2() },
        uWidth: { value: 2 },
        uAspect: { value: 1 },
        uGrain: { value: 1 },
        uBoil: shared.uBoil,
        uTime: shared.uTime,
        uInk: shared.uInk,
        uFogColor: shared.uFogColor,
        uSkyTop: { value: new THREE.Color() },
        uSkyMid: { value: new THREE.Color() },
        uSkyLow: { value: new THREE.Color() },
        uSun: { value: new THREE.Color() },
        uSunPos: { value: new THREE.Vector3() },
        uHorizon: { value: 0.3 },
        uRain: { value: 0 },
        uWipe: { value: new THREE.Vector4() },
        uWipeSide: { value: 0 },
        uGutter: { value: new THREE.Color(0xfffaf0) },
      },
    })
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.ink)
    this.quad.frustumCulled = false
  }

  resize(width: number, height: number, ratio: number) {
    this.width = width
    this.height = height
    this.ratio = ratio
    this.renderer.setPixelRatio(ratio)
    this.renderer.setSize(width, height, false)
    const w = Math.round(width * ratio)
    const h = Math.round(height * ratio)
    this.target.setSize(w, h)
    this.edgeTarget.setSize(w, h)
    this.edge.uniforms.uTexel.value.set(1 / w, 1 / h)
    this.ink.uniforms.uTexel.value.set(1 / w, 1 / h)
    this.ink.uniforms.uAspect.value = width / height
    const line =
      Math.max(1.5, Math.min(2.5, Math.min(width, height * 1.4) / 620)) * ratio
    this.line = line
    shared.uPixel.value = ratio * 1.05
  }

  draw(shot: Shot, wipe?: Wipe) {
    if (!wipe) {
      this.pass(shot, 0, wipe)
      return
    }
    this.pass(shot, -1, wipe)
    this.pass(wipe.shot, 1, wipe)
  }

  warm(shot: Shot) {
    this.renderer.compile(shot.scene, shot.camera)
    this.renderer.setRenderTarget(this.target)
    this.renderer.render(shot.scene, shot.camera)
  }

  private pass(shot: Shot, side: number, wipe: Wipe | undefined) {
    const { renderer } = this
    const look = shot.look
    shared.uShade.value.setHex(look.shade)
    shared.uInk.value.setHex(look.ink)
    shared.uFogColor.value.setHex(look.fogColor)
    shared.uFog.value.set(look.fog[0], look.fog[1], look.fog[2])
    shared.uLight.value.set(...look.light).normalize()
    this.shadows(shot)
    renderer.setRenderTarget(this.target)
    renderer.setClearColor(0x000000, 0)
    renderer.clear()
    renderer.render(shot.scene, shot.camera)
    this.edge.uniforms.uFar.value = look.fog[1]
    this.fullscreen(this.edge, this.edgeTarget)
    const u = this.ink.uniforms
    u.uSkyTop.value.setHex(look.sky[0])
    u.uSkyMid.value.setHex(look.sky[1])
    u.uSkyLow.value.setHex(look.sky[2])
    u.uSun.value.setHex(look.sunColor)
    u.uSunPos.value.set(...look.sun)
    u.uHorizon.value = look.horizon
    u.uRain.value = look.rain ?? 0
    u.uWidth.value = this.line * (look.line ?? 1)
    u.uWipeSide.value = side
    if (wipe) {
      const nx = Math.cos(wipe.angle)
      const ny = Math.sin(wipe.angle)
      const reach = (Math.abs(nx) + Math.abs(ny)) * 0.5 + 0.02
      const at = reach * (1 - 2 * wipe.amount)
      u.uWipe.value.set(0.5 + nx * at, 0.5 + ny * at, nx, ny)
    }
    this.fullscreen(this.ink, null)
  }

  private shadows(shot: Shot) {
    const { center, size } = shot.shadow
    shared.uShadowOn.value = size > 0 ? 1 : 0
    if (size <= 0) return
    const { sun, renderer } = this
    sun.left = sun.bottom = -size
    sun.right = sun.top = size
    sun.near = 1
    sun.far = size * 6
    sun.position.copy(center).addScaledVector(shared.uLight.value, size * 3)
    sun.up.set(0, 1, 0)
    sun.lookAt(center)
    sun.updateMatrixWorld()
    sun.updateProjectionMatrix()
    sun.layers.set(0)
    shared.uShadowMap.value = null
    shot.scene.overrideMaterial = this.depthMaterial
    renderer.setRenderTarget(this.shadowTarget)
    renderer.clear()
    renderer.render(shot.scene, sun)
    shot.scene.overrideMaterial = null
    shared.uShadowMatrix.value.multiplyMatrices(
      sun.projectionMatrix,
      sun.matrixWorldInverse,
    )
    shared.uShadowMap.value = this.shadowTarget.depthTexture
  }

  private fullscreen(
    material: THREE.ShaderMaterial,
    target: THREE.WebGLRenderTarget | null,
  ) {
    this.quad.material = material
    this.renderer.setRenderTarget(target)
    this.renderer.render(this.quad, this.quadCamera)
  }

  dispose() {
    this.target.dispose()
    this.edgeTarget.dispose()
    this.shadowTarget.dispose()
    this.renderer.dispose()
  }
}
