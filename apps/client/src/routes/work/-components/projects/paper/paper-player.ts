import * as THREE from 'three'

import { cue } from '../../../../-components/sound/cues'
import { clamp, lerp, smooth } from '../../../../-components/story/math'

import { type Axis, creaseAngle } from './folds'
import { lineMaterial, paperMaterial, shadowMaterial } from './materials'
import { type FoldPlan, type Pose, Sheet } from './sheet'

type Box = { left: number; top: number; width: number; height: number }

type PaperOptions = {
  canvas: HTMLCanvasElement
  plan: FoldPlan
  paper: number
  inside: HTMLCanvasElement
  face: HTMLCanvasElement
  sheet: Box
  item: () => { box: Box; turn: number }
  onMove: (progress: number) => void
  onRest: (open: boolean) => void
}

const CAMERA = 1750
const OPEN_SECONDS = 2.05
const CLOSE_SECONDS = 1.25
const FLIGHT_END = 0.4
const FIRST_FOLD = [0.17, 0.62] as const
const SECOND_FOLD = [0.42, 0.93] as const
const ONLY_FOLD = [0.2, 0.93] as const
const DRAG = 0.13
const AWAY = 260

export class PaperPlayer {
  private readonly renderer: THREE.WebGLRenderer
  private readonly scene = new THREE.Scene()
  private readonly camera = new THREE.PerspectiveCamera()
  private readonly group = new THREE.Group()
  private readonly sheet: Sheet
  private readonly paper: THREE.ShaderMaterial
  private readonly shadow = shadowMaterial()
  private readonly line = lineMaterial()
  private readonly start: { box: Box; turn: number }
  private readonly heard = new Set<string>()
  private progress = 0
  private direction = 0
  private last = 0
  private pace = 0
  private request = 0
  private bends: Pose['bends'] = { x: [], y: [] }
  private before: Pose['angles'] | undefined

  constructor(private readonly options: PaperOptions) {
    const { canvas, sheet, plan } = options
    THREE.ColorManagement.enabled = false
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    })
    this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace
    const width = window.innerWidth
    const height = window.innerHeight
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.renderer.setSize(width, height, false)
    this.camera.fov = (Math.atan(height / 2 / CAMERA) * 360) / Math.PI
    this.camera.aspect = width / height
    this.camera.near = 100
    this.camera.far = 12000
    this.camera.position.z = CAMERA
    this.camera.updateProjectionMatrix()
    this.sheet = new Sheet(sheet.width, sheet.height, plan)
    this.paper = paperMaterial(options.paper)
    this.start = options.item()
    this.dress(options.inside, options.face)
    const body = new THREE.Mesh(this.sheet.geometry, this.paper)
    const shade = new THREE.Mesh(this.sheet.geometry, this.shadow)
    const ink = new THREE.Mesh(this.sheet.lines.geometry, this.line)
    shade.renderOrder = -1
    ink.renderOrder = 1
    for (const mesh of [body, shade, ink]) mesh.frustumCulled = false
    this.group.add(body, shade)
    this.scene.add(this.group, ink)
    this.group.rotation.order = 'ZXY'
  }

  open() {
    this.heard.clear()
    this.go(1)
  }

  close(from = this.progress) {
    this.progress = from
    this.heard.clear()
    this.go(-1)
  }

  skip() {
    this.progress = this.direction > 0 ? 1 : 0
  }

  dispose() {
    window.cancelAnimationFrame(this.request)
    this.sheet.dispose()
    this.paper.uniforms.uInside.value.dispose()
    this.paper.uniforms.uFace.value.dispose()
    for (const material of [this.paper, this.shadow, this.line])
      material.dispose()
    this.renderer.dispose()
    this.renderer.forceContextLoss()
  }

  private dress(inside: HTMLCanvasElement, face: HTMLCanvasElement) {
    const { uniforms } = this.paper
    const texture = (canvas: HTMLCanvasElement) => {
      const map = new THREE.CanvasTexture(canvas)
      map.anisotropy = 8
      this.renderer.initTexture(map)
      return map
    }
    uniforms.uInside.value = texture(inside)
    uniforms.uFace.value = texture(face)
    uniforms.uSize.value.set(this.sheet.width, this.sheet.height)
    uniforms.uPixel.value = this.renderer.getPixelRatio()
    const place = ({ creases, length }: Axis, into: Float32Array) =>
      creases.forEach(({ at }, i) => (into[i] = at / length))
    place(this.sheet.x, uniforms.uCreaseX.value)
    place(this.sheet.y, uniforms.uCreaseY.value)
  }

  private go(direction: 1 | -1) {
    this.direction = direction
    this.last = performance.now()
    window.cancelAnimationFrame(this.request)
    this.frame(this.last)
  }

  private readonly frame = (now: number) => {
    const delta = clamp((now - this.last) / 1000, 0, 0.034)
    this.last = now
    const target =
      this.direction / (this.direction > 0 ? OPEN_SECONDS : CLOSE_SECONDS)
    this.pace += (target - this.pace) * (1 - Math.exp(-delta * 14))
    this.progress = clamp(this.progress + this.pace * delta)
    this.pose(delta, now / 1000)
    this.options.onMove(this.progress)
    const done = this.direction > 0 ? this.progress >= 1 : this.progress <= 0
    if (!done) {
      this.request = window.requestAnimationFrame(this.frame)
      return
    }
    this.pace = 0
    this.options.onRest(this.direction > 0)
  }

  private pose(delta: number, time: number) {
    const { sheet, progress: p } = this
    const { first } = this.options.plan
    const press = smooth(0.86, 1, p)
    const part = ([from, to]: readonly [number, number]) =>
      clamp((p - from) / (to - from))
    const single = !sheet.x.creases.length || !sheet.y.creases.length
    const outer = part(single ? ONLY_FOLD : FIRST_FOLD)
    const inner = part(single ? ONLY_FOLD : SECOND_FOLD)
    const angles = {
      x: sheet.x.creases.map((c) =>
        creaseAngle(c, first === 'x' ? inner : outer, press),
      ),
      y: sheet.y.creases.map((c) =>
        creaseAngle(c, first === 'y' ? inner : outer, press),
      ),
    }
    this.lag(angles, delta)
    sheet.place({ angles, bends: this.bends })
    sheet.lines.weigh(angles)
    const { uniforms } = this.paper
    const hold = (list: number[], into: Float32Array) =>
      list.forEach(
        (a, i) => (into[i] = Math.max(0, Math.sin(Math.abs(a)) * 1.5 - 0.5)),
      )
    hold(angles.x, uniforms.uHeldX.value)
    hold(angles.y, uniforms.uHeldY.value)
    this.fly(p, Math.max(share(angles.x), share(angles.y)))
    const boil = Math.floor(time * 6) % 5
    uniforms.uBoil.value = boil
    this.group.updateMatrixWorld()
    sheet.ink(this.camera.position, this.group.matrixWorld, boil)
    this.listen(outer, inner, p)
    this.renderer.render(this.scene, this.camera)
  }

  private lag(angles: Pose['angles'], delta: number) {
    const follow = (axis: 'x' | 'y') =>
      angles[axis].map((angle, i) => {
        const was = this.before?.[axis][i] ?? angle
        const speed = delta ? (angle - was) / delta : 0
        const target = clamp(-speed * DRAG, -1.15, 1.15)
        const now = this.bends[axis][i] ?? 0
        return now + (target - now) * (1 - Math.exp(-delta * 11))
      })
    this.bends = { x: follow('x'), y: follow('y') }
    this.before = angles
  }

  private fly(p: number, folded: number) {
    const { sheet, start, group } = this
    const { packet, width, height } = sheet
    const { innerWidth, innerHeight } = window
    const x = start.box.width / packet.width
    const y = start.box.height / packet.height
    const size = Math.sqrt(x * y)
    const table = CAMERA - CAMERA / size
    const flight = smooth(0, FLIGHT_END, p)
    const shape = smooth(0, 0.3, p)
    const centre = sheet.middle()
    const tall = height > innerHeight
    const { left, top } = this.options.sheet
    const seatX = left + (width - innerWidth) / 2
    const seatY = (innerHeight - height) / 2 - top
    const heldY = tall
      ? lerp(seatY + centre.y, 0, folded)
      : seatY * (1 - folded)
    const { box } = start
    const arc = Math.sin(clamp(p / 0.95) * Math.PI)
    group.rotation.set(
      -0.3 * arc,
      0.16 * arc,
      (-start.turn * Math.PI * (1 - flight)) / 180,
    )
    group.scale.set(lerp(x / size, 1, shape), lerp(y / size, 1, shape), 1)
    group.position
      .set(
        lerp(
          (box.left + (box.width - innerWidth) / 2) / size,
          seatX * (1 - folded),
          flight,
        ),
        lerp(((innerHeight - box.height) / 2 - box.top) / size, heldY, flight),
        lerp(table, 0, flight) - AWAY * arc,
      )
      .sub(centre.multiply(group.scale).applyEuler(group.rotation))
    this.shadow.uniforms.uTable.value = table
    this.shadow.uniforms.uAlpha.value = 0.42 * (1 - smooth(0.12, 0.4, p))
  }

  private listen(outer: number, inner: number, p: number) {
    const moments = { lift: p, outer, inner }
    for (const [name, at] of Object.entries(moments)) {
      const passed = this.direction > 0 ? at > 0.3 : at < 0.7
      if (!passed || this.heard.has(name) || (name === 'lift' && p > 0.6))
        continue
      this.heard.add(name)
      cue(name === 'lift' ? 'letter' : 'page')
    }
  }
}

export async function warmUp() {
  THREE.ColorManagement.enabled = false
  const canvas = document.createElement('canvas')
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  })
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace
  const scene = new THREE.Scene()
  const sheet = new Sheet(100, 100, {
    first: 'x',
    x: { fold: 'half', panels: 2 },
    y: { fold: 'flat', panels: 1 },
  })
  const materials = [paperMaterial(0xffffff), shadowMaterial(), lineMaterial()]
  for (const material of materials)
    scene.add(new THREE.Mesh(sheet.geometry, material))
  await renderer.compileAsync(scene, new THREE.PerspectiveCamera())
  for (const material of materials) material.dispose()
  sheet.dispose()
  renderer.dispose()
  renderer.forceContextLoss()
}

function share(angles: readonly number[]) {
  if (!angles.length) return 0
  const total = angles.reduce((sum, angle) => sum + Math.abs(angle), 0)
  return total / angles.length / Math.PI
}
