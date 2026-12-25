import * as THREE from 'three'

import type { Look } from '../../../../-components/story/types'
import { NOW, yearAndMonth } from '../timeline'

const FIELDS: readonly (readonly [number, number, number])[] = [
  [0xf7f4ff, 0xe1e6ff, 0xf7f4ff],
  [0xffdc45, 0xf0eeff, 0xa9d58c],
  [0xffd12e, 0xffe05c, 0x7cc35e],
  [0xffc44c, 0xf6d774, 0xa8cf62],
  [0xf7bd70, 0xefa85a, 0xffd394],
  [0x8fc06a, 0xeaa45c, 0x6fb56a],
  [0x2f9d6b, 0x1f8a78, 0x57b45e],
  [0x1f8a78, 0x35a36f, 0x49b487],
  [0x57b45e, 0x92cf5f, 0x35b083],
  [0xeeb94a, 0xd3cb52, 0x92cf5f],
  [0xf2a45c, 0xf6bd6a, 0xe98a5a],
  [0xdccbee, 0xeae3f9, 0xcbb6e6],
]

const TREES: readonly (readonly [number, number])[] = [
  [0xeef1ff, 0x8fb2d9],
  [0xdfe9f7, 0x4f9f97],
  [0x2f9d8a, 0x57b48a],
  [0x2f9d8a, 0x57b48a],
  [0x3c8f6e, 0x7ba75c],
  [0x2a7f6c, 0x3f9f6a],
  [0x0f6e6e, 0x178a78],
  [0x0f6e6e, 0x178a78],
  [0x178a78, 0x2a9d74],
  [0x2f8f78, 0xc98a3c],
  [0x2f7f80, 0xd9703f],
  [0x5f8fb0, 0x3f7f9a],
]

type Weather = {
  month: number
  sky: Look['sky']
  shade: number
  fog: number
  sun: Look['sunColor']
  rain: number
  light: Look['light']
}

const WEATHER: readonly Weather[] = [
  {
    month: 0.5,
    sky: [0x4f7fdc, 0xa3c6f4, 0xffe8d8],
    shade: 0x93a0e4,
    fog: 0xe3e6ff,
    sun: 0xfffbe0,
    rain: 0,
    light: [-0.62, 0.5, 0.6],
  },
  {
    month: 2.6,
    sky: [0x8d7be0, 0xd6a6e8, 0xffe3cf],
    shade: 0xa07fce,
    fog: 0xffdcd0,
    sun: 0xfffbe0,
    rain: 0,
    light: [-0.5, 0.65, 0.56],
  },
  {
    month: 4.7,
    sky: [0xf2734c, 0xffb765, 0xfff0b8],
    shade: 0xa877b8,
    fog: 0xffdca8,
    sun: 0xfffbe0,
    rain: 0,
    light: [-0.3, 0.85, 0.45],
  },
  {
    month: 5.7,
    sky: [0x4c6cc4, 0xb9a3d6, 0xffe2b4],
    shade: 0x8f86cc,
    fog: 0xe6d3c8,
    sun: 0xfffbe0,
    rain: 0,
    light: [-0.35, 0.8, 0.5],
  },
  {
    month: 6.6,
    sky: [0x1f5f7c, 0x3f94a0, 0x9fd6c4],
    shade: 0x6f8fc4,
    fog: 0x8fcabf,
    sun: 0xd9f2e6,
    rain: 0.8,
    light: [-0.4, 0.75, 0.52],
  },
  {
    month: 7.4,
    sky: [0x1f5f7c, 0x3f94a0, 0x9fd6c4],
    shade: 0x6f8fc4,
    fog: 0x8fcabf,
    sun: 0xd9f2e6,
    rain: 0.7,
    light: [-0.4, 0.75, 0.52],
  },
  {
    month: 9,
    sky: [0x2389d8, 0x86cdf2, 0xfff3cf],
    shade: 0x8490d8,
    fog: 0xd4ecf4,
    sun: 0xfffbe0,
    rain: 0,
    light: [-0.55, 0.62, 0.56],
  },
  {
    month: 9.9,
    sky: [0x5f86e0, 0xe7b4d2, 0xffe6b4],
    shade: 0x8c86d8,
    fog: 0xf6dcc4,
    sun: 0xfffbe0,
    rain: 0,
    light: [-0.66, 0.56, 0.5],
  },
  {
    month: 10.7,
    sky: [0xf0584a, 0xff9d5c, 0xffe9a3],
    shade: 0x8f7fd6,
    fog: 0xffd3a6,
    sun: 0xfffbe0,
    rain: 0,
    light: [-0.76, 0.48, 0.42],
  },
  {
    month: 11.7,
    sky: [0x6a62cc, 0xe3a0cc, 0xffdcc8],
    shade: 0x9088d8,
    fog: 0xf4d6e0,
    sun: 0xfffbe0,
    rain: 0,
    light: [-0.7, 0.48, 0.52],
  },
]

const BLANK = [0xfff3d6, 0xfff8e6, 0xffefcb]

const paint = new THREE.Color()
const other = new THREE.Color()

export const fieldTint = (month: number, pick: number) =>
  pickFrom(month > NOW ? BLANK : FIELDS[yearAndMonth(month).month], pick)

export const treeTint = (month: number, pick: number) =>
  pickFrom(month > NOW ? BLANK : TREES[yearAndMonth(month).month], pick)

export const isSnowy = (month: number) => {
  const at = yearAndMonth(month).month
  return at === 0 || at === 11
}

export const inFlower = (month: number) => {
  if (month > NOW) return false
  const at = yearAndMonth(month).month
  return at >= 1 && at <= 3
}

export function lookAt(date: number): Look {
  const at = (yearAndMonth(date).month + (date - Math.floor(date))) % 12
  const next = WEATHER.findIndex((weather) => weather.month > at)
  const b = WEATHER[next < 0 ? 0 : next]
  const a = WEATHER[(next < 1 ? WEATHER.length : next) - 1]
  const length = (b.month - a.month + 12) % 12
  const t = ((at - a.month + 12) % 12) / length
  const mix = (from: number, to: number) =>
    paint.setHex(from).lerp(other.setHex(to), t).getHex()
  const number = (from: number, to: number) => from + (to - from) * t
  return {
    sky: [
      mix(a.sky[0], b.sky[0]),
      mix(a.sky[1], b.sky[1]),
      mix(a.sky[2], b.sky[2]),
    ],
    horizon: 0.42,
    sunColor: mix(a.sun, b.sun),
    sun: [0.74, 0.8, 0.05 * (1 - number(a.rain, b.rain))],
    shade: mix(a.shade, b.shade),
    ink: 0x231545,
    fogColor: mix(a.fog, b.fog),
    fog: [70, 460, 0.78],
    light: [
      number(a.light[0], b.light[0]),
      number(a.light[1], b.light[1]),
      number(a.light[2], b.light[2]),
    ],
    rain: number(a.rain, b.rain),
  }
}

function pickFrom(colors: readonly number[], pick: number) {
  if (pick < 0.62) return colors[0]
  return colors[pick < 0.84 ? 1 : colors.length - 1]
}
