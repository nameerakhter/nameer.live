import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

import { HANDLES } from './handles'
import { DISPLAY } from './lettering'
import { turnGeometry } from './turned'

const PITCH = 3.5
const BEAT = 0.62
const SPREAD = 26
const LACQUER = ['#e0301a', '#f7a600', '#2336ad', '#12803c', '#d81e6e', '#f6ecd2', '#0f9aa3']
const motion = `
  attribute vec3 aCell;
  uniform float uClock, uPointerForce; uniform vec2 uPointer;
  float beatOf(vec3 cell) { return (uClock - cell.z) / ${BEAT}; }
  float liftOf(vec3 cell) {
    float b = beatOf(cell);
    if (b < 0.0) return min(-b * 26.0, 90.0);
    float p = fract(b);
    float up = smoothstep(0.08, 0.5, p) * (1.0 - pow(smoothstep(0.62, 1.0, p), 3.0));
    float near = exp(-pow(length(cell.xy - uPointer) / 9.0, 2.0)) * uPointerForce;
    return up * (0.9 + near * 5.0) + near * 1.5;
  }
`

export function createField(scene: THREE.Scene, aspect: number) {
  const portrait = aspect < 1
  const rows = portrait ? 60 : 38
  const cols = Math.ceil(rows * Math.min(aspect, 2.2) * 1.04) | 1
  const count = rows * cols
  const uniforms = {
    uClock: { value: -10 },
    uPointer: { value: new THREE.Vector2(999, 999) },
    uPointerForce: { value: 0 },
    uSpell: { value: 0 },
  }

  const glyph = readGlyph(cols, rows, portrait)
  const cells = new Float32Array(count * 3)
  const lacquer = new Float32Array(count * 3)
  const spelled = new Float32Array(count * 3)
  const color = new THREE.Color()
  for (let i = 0; i < count; i++) {
    const col = i % cols
    const row = Math.floor(i / cols)
    const x = (col - (cols - 1) / 2) * PITCH
    const z = (row - (rows - 1) / 2) * PITCH
    cells.set([x, z, Math.hypot(x, z * 1.2) / SPREAD + Math.random() * 0.05], i * 3)
    color.set(LACQUER[Math.floor(Math.random() * LACQUER.length)]).toArray(lacquer, i * 3)
    color.set(glyph[i] ? '#ffc21a' : '#2a1180').toArray(spelled, i * 3)
  }
  const cellAttribute = new THREE.InstancedBufferAttribute(cells, 3)

  const stampGeometry = createLowStamp()
  stampGeometry.setAttribute('aCell', cellAttribute)
  stampGeometry.setAttribute('aLacquer', new THREE.InstancedBufferAttribute(lacquer, 3))
  stampGeometry.setAttribute('aSpelled', new THREE.InstancedBufferAttribute(spelled, 3))
  const stampMaterial = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.4, clearcoat: 1, clearcoatRoughness: 0.12 })
  stampMaterial.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${motion}\nattribute vec3 aLacquer, aSpelled; attribute float aTint; uniform float uSpell;`)
      .replace('#include <color_vertex>', '#include <color_vertex>\nvColor.rgb = mix(vColor.rgb * mix(vec3(1.0), aLacquer, aTint), aSpelled, uSpell);')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += vec3(aCell.x, liftOf(aCell), aCell.y);')
  }

  const paperGeometry = new THREE.PlaneGeometry(PITCH * 0.86, PITCH * 0.86).rotateX(-Math.PI / 2)
  paperGeometry.setAttribute('aCell', cellAttribute)
  paperGeometry.setAttribute('aSpelled', stampGeometry.getAttribute('aSpelled'))
  const paperMaterial = new THREE.MeshStandardMaterial({ color: '#cfe2c0', roughness: 0.9 })
  paperMaterial.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${motion}\nattribute vec3 aSpelled; varying vec3 vSpelled; varying vec2 vPaper; varying float vLift, vBeat;`)
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vSpelled = aSpelled; vPaper = position.xz; vLift = liftOf(aCell); vBeat = beatOf(aCell);
        float arrive = clamp(vBeat + 1.6, 0.0, 1.0);
        transformed = transformed * arrive + vec3(aCell.x, 0.03, aCell.y);`,
      )
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uSpell; varying vec3 vSpelled; varying vec2 vPaper; varying float vLift, vBeat;')
      .replace(
        '#include <map_fragment>',
        `float r = length(vPaper);
        float seal = smoothstep(1.02, 0.98, r) * (1.0 - smoothstep(0.88, 0.84, r) + smoothstep(0.6, 0.56, r));
        diffuseColor.rgb *= mix(vec3(1.0), vec3(0.2, 0.06, 0.62), seal * step(0.0, vBeat) * 0.9);
        diffuseColor.rgb = mix(diffuseColor.rgb, vSpelled * 0.85, uSpell);
        float shade = exp(-max(length(vPaper - vec2(0.45, 0.4) * vLift) - 0.95, 0.0) * 3.2 / (1.0 + vLift)) / (1.0 + vLift * 0.6);
        diffuseColor.rgb *= 1.0 - 0.72 * shade;`,
      )
  }

  const stamps = new THREE.InstancedMesh(stampGeometry, stampMaterial, count)
  const papers = new THREE.InstancedMesh(paperGeometry, paperMaterial, count)
  const identity = new THREE.Matrix4()
  for (let i = 0; i < count; i++) {
    stamps.setMatrixAt(i, identity)
    papers.setMatrixAt(i, identity)
  }
  stamps.frustumCulled = papers.frustumCulled = false
  const group = new THREE.Group()
  group.add(stamps, papers)
  scene.add(group)

  return {
    group,
    uniforms,
    count,
    width: cols * PITCH,
    depth: rows * PITCH,
    beat: BEAT,
    dispose() {
      scene.remove(group)
      for (const mesh of [stamps, papers]) mesh.dispose()
      stampGeometry.dispose()
      paperGeometry.dispose()
      stampMaterial.dispose()
      paperMaterial.dispose()
    },
  }
}

export type Field = ReturnType<typeof createField>

function createLowStamp() {
  const base = turnGeometry([[0.42, 1.02, 1.02, 7, '#c98b4d']], 20, 5)
  const handle = turnGeometry(
    HANDLES.counter.map(([height, bottom, top, round]) => [height, bottom * 1.2, top * 1.2, round, '#ffffff'] as const),
    16,
    7,
  ).translate(0, 0.4, 0)
  for (const [geometry, tint] of [[base, 0], [handle, 1]] as const) {
    const values = new Float32Array(geometry.attributes.position.count).fill(tint)
    geometry.setAttribute('aTint', new THREE.BufferAttribute(values, 1))
  }
  return mergeGeometries([base, handle])
}

function readGlyph(cols: number, rows: number, portrait: boolean) {
  const canvas = document.createElement('canvas')
  canvas.width = cols * 8
  canvas.height = rows * 8
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  ctx.fillStyle = '#fff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const lines = portrait ? ['1', 'Cr+'] : ['1Cr+']
  ctx.font = `400 100px ${DISPLAY}`
  const widest = Math.max(...lines.map((line) => ctx.measureText(line).width))
  const size = Math.min((canvas.width * 0.8 * 100) / widest, canvas.height * (portrait ? 0.86 : 0.74))
  ctx.font = `400 ${size}px ${DISPLAY}`
  ctx.lineWidth = 7
  ctx.strokeStyle = '#fff'
  lines.forEach((line, index) => {
    const y = canvas.height * 0.46 + (index - (lines.length - 1) / 2) * size * 0.8
    ctx.fillText(line, canvas.width / 2, y)
    ctx.strokeText(line, canvas.width / 2, y)
  })
  const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data
  return Array.from({ length: cols * rows }, (_, i) => {
    const x = (i % cols) * 8 + 4
    const y = Math.floor(i / cols) * 8 + 4
    return data[(y * canvas.width + x) * 4 + 3] > 120
  })
}
