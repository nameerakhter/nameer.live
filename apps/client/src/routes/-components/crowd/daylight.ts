export const daylight = (progress: number) => {
  const day = Math.min(1, progress / 0.84)
  const dusk = Math.min(1, Math.max(0, (progress - 0.8) / 0.18))
  const noon = Math.sin(day * Math.PI)
  const mix = (a: number[], b: number[]) =>
    a.map((v, k) => v + (b[k] - v) * dusk)
  const sun: [number, number] = [
    1.05 - day * 2.1 - dusk * 1.0,
    0.72 - noon * 0.34 + dusk * 0.12,
  ]
  return {
    sun,
    glow: dusk,
    sunColor: mix(
      [1.1 + noon * 0.08, 1.0 + noon * 0.1, 0.84 + noon * 0.16],
      [1.7, 0.98, 0.5],
    ),
    sky: mix([0.52, 0.5, 0.56], [0.48, 0.43, 0.7]),
    shade: mix([0.17, 0.03, 0.22, 0.5], [0.05, 0.02, 0.16, 0.6]),
  }
}
