import { buildDog, buildPerson } from './mesh'
import {
  FIGURE_FRAG,
  FIGURE_VERT,
  LAMP_FRAG,
  LAMP_VERT,
  RIVER_FRAG,
  RIVER_VERT,
} from './shaders'

export const STRIDE = 16

export type River = { rect: number[]; shape: number[]; bridges: number[] }

export type Frame = {
  origin: [number, number]
  eye: [number, number]
  zoom: number
  time: number
  sun: [number, number]
  sunColor: number[]
  sky: number[]
  shade: number[]
  glow: number
  people: Float32Array
  count: number
  dog: Float32Array
  river?: River
}

export const createRenderer = (canvas: HTMLCanvasElement, capacity: number) => {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: true,
    stencil: true,
    premultipliedAlpha: true,
  })
  if (!gl) return null

  const figure = program(gl, FIGURE_VERT, FIGURE_FRAG)
  const water = program(gl, RIVER_VERT, RIVER_FRAG)
  const lamp = program(gl, LAMP_VERT, LAMP_FRAG)
  const people = figureArray(gl, buildPerson(), capacity)
  const dog = figureArray(gl, buildDog(), 1)
  const empty = gl.createVertexArray()
  const lamps = lampArray(gl, people.buffer)
  let ratio = 1
  const view: [number, number] = [1, 1]

  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  gl.depthFunc(gl.LEQUAL)

  const resize = (width: number, height: number, density: number) => {
    ratio = density
    view[0] = width
    view[1] = height
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`
    gl.viewport(0, 0, canvas.width, canvas.height)
  }

  const camera = (p: Program, f: Frame) => {
    gl.useProgram(p.id)
    gl.uniform2fv(p.at('uView'), view)
    gl.uniform2fv(p.at('uOrigin'), f.origin)
    gl.uniform2fv(p.at('uEye'), f.eye)
    gl.uniform1f(p.at('uZoom'), f.zoom)
    gl.uniform2fv(p.at('uSun'), f.sun)
    gl.uniform1f(p.at('uTime'), f.time)
  }

  const drawFigures = (count: number) => {
    gl.bindVertexArray(people.vao)
    gl.drawArraysInstanced(gl.TRIANGLES, 0, people.vertices, count)
    gl.bindVertexArray(dog.vao)
    gl.drawArraysInstanced(gl.TRIANGLES, 0, dog.vertices, 1)
  }

  const draw = (f: Frame) => {
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT)

    if (f.river) {
      camera(water, f)
      gl.uniform4fv(water.at('uRect'), f.river.rect)
      gl.uniform4fv(water.at('uRiver'), f.river.shape)
      gl.uniform4fv(water.at('uBridges'), f.river.bridges)
      gl.disable(gl.DEPTH_TEST)
      gl.bindVertexArray(empty)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }

    upload(gl, people.buffer, f.people, f.count)
    upload(gl, dog.buffer, f.dog, 1)
    camera(figure, f)
    gl.uniform3fv(figure.at('uSunColor'), f.sunColor)
    gl.uniform3fv(figure.at('uSky'), f.sky)
    gl.uniform4fv(figure.at('uShade'), f.shade)

    gl.disable(gl.DEPTH_TEST)
    gl.enable(gl.STENCIL_TEST)
    gl.stencilFunc(gl.EQUAL, 0, 0xff)
    gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR)
    gl.uniform1f(figure.at('uShadow'), 1)
    drawFigures(f.count)
    gl.disable(gl.STENCIL_TEST)

    if (f.glow > 0.01) {
      camera(lamp, f)
      gl.uniform1f(lamp.at('uGlow'), f.glow)
      gl.uniform1f(lamp.at('uRatio'), ratio)
      gl.bindVertexArray(lamps)
      gl.drawArrays(gl.POINTS, 0, f.count)
      gl.useProgram(figure.id)
    }

    gl.enable(gl.DEPTH_TEST)
    gl.uniform1f(figure.at('uShadow'), 0)
    drawFigures(f.count)
  }

  return { resize, draw }
}

type Program = ReturnType<typeof program>

const program = (gl: WebGL2RenderingContext, vert: string, frag: string) => {
  const id = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vert],
    [gl.FRAGMENT_SHADER, frag],
  ] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(shader) ?? 'Shader did not compile')
    }
    gl.attachShader(id, shader)
  }
  gl.linkProgram(id)
  if (!gl.getProgramParameter(id, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(id) ?? 'Program did not link')
  }
  const places = new Map<string, WebGLUniformLocation | null>()
  const at = (name: string) => {
    if (!places.has(name)) places.set(name, gl.getUniformLocation(id, name))
    return places.get(name) ?? null
  }
  return { id, at }
}

const figureArray = (
  gl: WebGL2RenderingContext,
  mesh: Float32Array<ArrayBuffer>,
  capacity: number,
) => {
  const vao = gl.createVertexArray()
  gl.bindVertexArray(vao)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, mesh, gl.STATIC_DRAW)
  for (const [slot, size, offset] of [
    [0, 3, 0],
    [1, 3, 12],
    [2, 1, 24],
  ] as const) {
    gl.enableVertexAttribArray(slot)
    gl.vertexAttribPointer(slot, size, gl.FLOAT, false, 28, offset)
  }
  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, capacity * STRIDE * 4, gl.DYNAMIC_DRAW)
  for (let i = 0; i < 4; i++) {
    gl.enableVertexAttribArray(3 + i)
    gl.vertexAttribPointer(3 + i, 4, gl.FLOAT, false, STRIDE * 4, i * 16)
    gl.vertexAttribDivisor(3 + i, 1)
  }
  return { vao, buffer, vertices: mesh.length / 7 }
}

const lampArray = (gl: WebGL2RenderingContext, buffer: WebGLBuffer) => {
  const vao = gl.createVertexArray()
  gl.bindVertexArray(vao)
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.enableVertexAttribArray(3)
  gl.vertexAttribPointer(3, 4, gl.FLOAT, false, STRIDE * 4, 0)
  gl.enableVertexAttribArray(6)
  gl.vertexAttribPointer(6, 4, gl.FLOAT, false, STRIDE * 4, 48)
  return vao
}

const upload = (
  gl: WebGL2RenderingContext,
  buffer: WebGLBuffer,
  data: Float32Array,
  count: number,
) => {
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, count * STRIDE)
}
