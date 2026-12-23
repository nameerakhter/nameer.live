export type ClothTarget = {
  topAngle: number
  bottomAngle: number
  lift: number
  gather: number
  tension: number
  wind: number
  time: number
  wave: number
  waveStrength: number
  press: {
    x: number
    y: number
    dx: number
    dy: number
    push: number
    radius: number
  }
}

const STEP = 1 / 60
const ITERATIONS = 7

export function createCloth(
  columns: number,
  rows: number,
  width: number,
  height: number,
) {
  const count = columns * rows
  const now = new Float32Array(count * 4)
  const before = new Float32Array(count * 3)
  const dx = width / (columns - 1)
  const dy = height / (rows - 1)
  let owed = 0

  function hang(target: ClothTarget) {
    for (let r = 0; r < rows; r++) {
      const v = r / (rows - 1)
      const angle = target.topAngle + (target.bottomAngle - target.topAngle) * v
      for (let c = 0; c < columns; c++) {
        const i = r * columns + c
        const s = (c / (columns - 1) - 0.5) * width * (1 - target.gather)
        now[i * 4] = s * Math.cos(angle)
        now[i * 4 + 1] = height / 2 - r * dy + target.lift
        now[i * 4 + 2] = s * Math.sin(angle) + folds(s, target) * 1.5
        now[i * 4 + 3] = 1
        before[i * 3] = now[i * 4]
        before[i * 3 + 1] = now[i * 4 + 1]
        before[i * 3 + 2] = now[i * 4 + 2]
      }
    }
  }

  function folds(s: number, { gather, time }: ClothTarget) {
    const depth = Math.sqrt(Math.max(0, gather)) * 0.2
    return (
      depth *
      (Math.sin(s * 7.3 + 0.6 + Math.sin(time * 0.31) * 0.5) * 0.62 +
        Math.sin(s * 12.9 + 2.1 - Math.sin(time * 0.23) * 0.4) * 0.3)
    )
  }

  function advance(target: ClothTarget, dt: number) {
    owed = Math.min(owed + dt, STEP * 3)
    while (owed >= STEP) {
      step(target)
      owed -= STEP
    }
  }

  function step(target: ClothTarget) {
    applyForces(target)
    for (let k = 0; k < ITERATIONS; k++) {
      holdEdges(target)
      link(1, 0, dx, 0.95)
      link(0, 1, dy, 0.95)
      link(1, 1, Math.hypot(dx, dy), 0.22)
      link(-1, 1, Math.hypot(dx, dy), 0.22)
      if (k % 2 === 0) {
        link(2, 0, dx * 2, 0.16)
        link(0, 2, dy * 2, 0.16)
      }
    }
    holdEdges(target)
  }

  function applyForces(target: ClothTarget) {
    const { time, wind, press, wave, waveStrength } = target
    const damp = 0.975
    const fall = -2.2 * STEP * STEP
    const facing = Math.cos(target.topAngle) >= 0 ? 1 : -1
    for (let i = 0; i < count; i++) {
      const p = i * 4
      const b = i * 3
      const x = now[p]
      const y = now[p + 1]
      const z = now[p + 2]
      const u = (i % columns) / (columns - 1)
      const v = Math.floor(i / columns) / (rows - 1)
      const gust =
        Math.sin(x * 2.1 - time * 1.3 + y * 0.9) * 0.55 +
        Math.sin(x * 4.7 + time * 1.9 - y * 2.3) * 0.28 +
        Math.sin(y * 3.4 - time * 2.3 + x) * 0.22
      let fz = gust * wind
      if (waveStrength > 0.001) {
        const across = facing > 0 ? u : 1 - u
        const d = (across + v * 0.16 - wave * 1.36 + 0.1) / 0.085
        fz += Math.exp(-d * d) * waveStrength
      }
      let fx = 0
      let fy = 0
      const px = x - press.x
      const py = y - press.y
      const near = Math.exp(
        -(px * px + py * py) / (press.radius * press.radius),
      )
      if (near > 0.01) {
        fz += near * press.push
        fx += near * press.dx
        fy += near * press.dy
      }
      const s2 = STEP * STEP
      let vx = (x - before[b]) * damp + fx * s2
      let vy = (y - before[b + 1]) * damp + fall + fy * s2
      let vz = (z - before[b + 2]) * damp + fz * s2
      const speed = Math.hypot(vx, vy, vz)
      if (speed > 0.12) {
        const limit = 0.12 / speed
        vx *= limit
        vy *= limit
        vz *= limit
      }
      before[b] = x
      before[b + 1] = y
      before[b + 2] = z
      now[p] = x + vx
      now[p + 1] = y + vy
      now[p + 2] = z + vz
    }
  }

  function holdEdges(target: ClothTarget) {
    const topCos = Math.cos(target.topAngle)
    const topSin = Math.sin(target.topAngle)
    const lowCos = Math.cos(target.bottomAngle)
    const lowSin = Math.sin(target.bottomAngle)
    for (let c = 0; c < columns; c++) {
      const s = (c / (columns - 1) - 0.5) * width * (1 - target.gather)
      const f = folds(s, target)
      const t = c * 4
      now[t] = s * topCos - f * topSin
      now[t + 1] = height / 2 + target.lift
      now[t + 2] = s * topSin + f * topCos
      const l = ((rows - 1) * columns + c) * 4
      const pull = target.tension
      const g = f * 0.8
      now[l] += (s * lowCos - g * lowSin - now[l]) * pull
      now[l + 1] +=
        ((-height / 2) * 0.998 + target.lift - now[l + 1]) * pull * 0.6
      now[l + 2] += (s * lowSin + g * lowCos - now[l + 2]) * pull
    }
    stretchSides(target)
  }

  function stretchSides({ topAngle, bottomAngle, tension }: ClothTarget) {
    const pull = Math.max(0, tension - 0.3) * 0.5
    for (let r = 1; r < rows - 1; r++) {
      const angle = topAngle + ((bottomAngle - topAngle) * r) / (rows - 1)
      for (const c of [0, columns - 1]) {
        const i = (r * columns + c) * 4
        const s = (c === 0 ? -0.5 : 0.5) * width
        now[i] += (s * Math.cos(angle) - now[i]) * pull
        now[i + 2] += (s * Math.sin(angle) - now[i + 2]) * pull
      }
    }
  }

  function link(stepC: number, stepR: number, rest: number, stiffness: number) {
    const fromC = stepC < 0 ? -stepC : 0
    const toC = columns - (stepC > 0 ? stepC : 0)
    const toR = rows - stepR
    const jump = (stepR * columns + stepC) * 4
    for (let r = 0; r < toR; r++) {
      for (let c = fromC; c < toC; c++) {
        const a = (r * columns + c) * 4
        const b = a + jump
        const x = now[b] - now[a]
        const y = now[b + 1] - now[a + 1]
        const z = now[b + 2] - now[a + 2]
        const d = Math.sqrt(x * x + y * y + z * z) + 1e-9
        const k = ((d - rest) / d) * 0.5 * stiffness
        now[a] += x * k
        now[a + 1] += y * k
        now[a + 2] += z * k
        now[b] -= x * k
        now[b + 1] -= y * k
        now[b + 2] -= z * k
      }
    }
  }

  return { points: now, hang, advance }
}
