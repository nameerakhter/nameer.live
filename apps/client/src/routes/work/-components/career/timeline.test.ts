import { expect, test } from 'bun:test'

import { LEGS, SCREENS, monthAt } from './journey'
import { MONTH, spotAt } from './ride/line'
import { CARS, SIDINGS, frontOf, sidingOffset } from './ride/sidings'
import { NOW, OPEN_TRACK, SECTIONS, dateName, sectionOf } from './timeline'

const span = (id: string) => {
  const { from, to } = sectionOf(id)
  return [from, to]
}

test('places every job on its real months', () => {
  expect(span('upes')).toEqual([0, 45])
  expect(span('plutosone')).toEqual([31, 34])
  expect(span('iit-roorkee')).toEqual([38, 46])
  expect(span('prodios-labs')).toEqual([50, 73])
  expect(span('taxida')).toEqual([73, NOW])
  expect(dateName(73)).toBe('Dec 2026')
})

test('gives both internships a second track that joins on real dates', () => {
  const sides = SECTIONS.filter((section) => section.side)
  expect(sides.map(({ job }) => job.id)).toEqual(['plutosone', 'iit-roorkee'])
  for (const siding of SIDINGS.filter(({ loop }) => loop)) {
    expect(siding.from).toBe(siding.section.from * MONTH)
    expect(siding.to).toBe(siding.section.to * MONTH)
    expect(sidingOffset(siding, siding.from)).toBe(0)
    expect(sidingOffset(siding, siding.to)).toBe(0)
  }
})

test('leaves only Sep to Dec 2024 as open track', () => {
  expect(OPEN_TRACK).toEqual([{ from: 46, to: 50 }])
})

test('lays the same length of track for every month', () => {
  for (let month = 0; month < Math.ceil(NOW); month++) {
    let length = 0
    let last = spotAt(month * MONTH).position
    for (let i = 1; i <= 200; i++) {
      const next = spotAt((month + i / 200) * MONTH).position
      length += next.distanceTo(last)
      last = next
    }
    expect(length).toBeCloseTo(MONTH, 1)
  }
})

test('never moves the train back or lets two wagons touch', () => {
  let before = 0
  for (let i = 0; i <= 4000; i++) {
    const month = monthAt((SCREENS * i) / 4000)
    expect(month).toBeGreaterThanOrEqual(before - 1e-9)
    before = month
    const cars = CARS.map((car) => {
      const front = frontOf(car, month * MONTH)
      return {
        front,
        side: car.siding ? sidingOffset(car.siding, front) : 0,
      }
    })
    for (const a of cars)
      for (const b of cars)
        if (a !== b && Math.abs(a.side - b.side) < 2.2)
          expect(Math.abs(a.front - b.front)).toBeGreaterThan(5.8)
  }
  expect(LEGS[LEGS.length - 1].to).toBe(NOW)
  expect(before).toBeCloseTo(NOW, 6)
})

test('shows each ticket only inside the months of its job', () => {
  for (const { section, start, end } of LEGS) {
    if (!section) continue
    expect(monthAt(start)).toBeGreaterThanOrEqual(section.from)
    expect(monthAt(end)).toBeLessThan(section.to)
  }
})
