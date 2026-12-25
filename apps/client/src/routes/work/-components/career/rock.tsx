import { memo } from 'react'

import { type Post, endOfPost } from './career-data'
import {
  INK,
  type Point,
  SHADE,
  area,
  chance,
  drift,
  rough,
  stroke,
  trace,
} from './ink'
import type { Mountain } from './mountain'
import { endOf, startOf } from './time'

type RockProps = {
  mountain: Mountain
  posts: readonly Post[]
}

const EMPTY = '#fff3d6'

export const Rock = memo(function Rock({ mountain, posts }: RockProps) {
  const { width, height, y, now, sample, cutAt, phone, month } = mountain
  const right = width + 20
  const base = posts.filter(({ id }) => id !== 'roorkee' && id !== 'plutos')
  const pockets = posts.filter(({ id }) => id === 'roorkee' || id === 'plutos')
  const edge = sample(0, height, cutAt)
  const lip = sample(
    0,
    height,
    (depth) =>
      cutAt(depth) - (phone ? 5 : 11) + rough(depth / 23, 33) * (phone ? 2 : 6),
  )

  return (
    <>
      <path d={area([...lip, ...edge.slice().reverse()])} fill="#8a6fc9" />
      <path d={area([...edge, [right, height], [right, 0]])} fill={EMPTY} />
      {base.map((post) => {
        const top = y(endOfPost(post, now))
        const bottom = y(startOf(post.start))
        return (
          <path
            key={post.id}
            d={area([
              ...sample(top, bottom, cutAt),
              ...seam(cutAt(bottom), right, bottom),
              ...seam(right, cutAt(top), top),
            ])}
            fill={post.rock}
          />
        )
      })}
      {Array.from({ length: Math.ceil(height / (month * 6)) }, (_, i) => (
        <Strata key={i} mountain={mountain} from={i * 6} />
      ))}
      {base.map((post) => {
        const bottom = y(startOf(post.start))
        const top = y(endOfPost(post, now))
        return (
          <g key={post.id}>
            <Seam
              from={cutAt(bottom)}
              to={right}
              depth={bottom}
              phone={phone}
            />
            {post.end && (
              <Seam from={cutAt(top)} to={right} depth={top} phone={phone} />
            )}
          </g>
        )
      })}
      {pockets.map((post) => (
        <Pocket key={post.id} mountain={mountain} post={post} />
      ))}
      <path d={stroke(trace(edge, { shake: 0.8 }), phone ? 3 : 5)} fill={INK} />
      <path d={stroke(trace(lip, { shake: 0.8 }), phone ? 2 : 3)} fill={INK} />
    </>
  )
})

function seam(from: number, to: number, depth: number): Point[] {
  const count = Math.ceil(Math.abs(to - from) / 16)
  return Array.from({ length: count + 1 }, (_, i) => {
    const x = from + ((to - from) * i) / count
    return [x, depth + drift(x / 70, Math.round(depth)) * 3] as const
  })
}

type SeamProps = { from: number; to: number; depth: number; phone: boolean }

function Seam({ from, to, depth, phone }: SeamProps) {
  return (
    <path
      d={stroke(seam(from, to, depth), phone ? 2.6 : 4, { seed: depth })}
      fill={INK}
    />
  )
}

type StrataProps = { mountain: Mountain; from: number }

function Strata({ mountain, from }: StrataProps) {
  const { width, y, now, cutAt, height, phone, month } = mountain
  let lines = ''
  let stones = ''
  const newest = Math.floor(now)
  for (let i = from; i < from + 6; i++) {
    const depth = y(newest - i)
    if (depth > height - 4) break
    let x = cutAt(depth) + 6
    let k = 0
    while (x < width) {
      const long = 30 + chance(i * 9 + k) * (phone ? 60 : 150)
      lines += stroke(
        seam(x, Math.min(width + 10, x + long), depth + drift(k, i) * 1.5),
        1.7,
        { seed: k },
      )
      x += long + 8 + chance(i + k * 5) * 26
      k++
    }
    for (let s = 0; s < width / 260; s++) {
      const px = cutAt(depth) + 20 + chance(i * 41 + s) * (width - cutAt(depth))
      const py = depth + 16 + chance(i * 23 + s) * month * 0.6
      const r = 2 + chance(i + s * 3) * 4
      stones += stroke(
        trace(
          [
            [px - r, py],
            [px, py - r * 0.8],
            [px + r * 1.3, py],
            [px, py + r * 0.6],
          ],
          { closed: true, step: 3 },
        ),
        1.6,
        { closed: true },
      )
    }
  }
  const middle = y(newest - from - 3)
  const thick = month * (0.2 + chance(from) * 0.25)
  const vein = (side: number) =>
    Array.from({ length: 40 }, (_, i): Point => {
      const left = cutAt(middle)
      const x = left + ((width + 20 - left) * i) / 39
      return [
        x,
        middle +
          side * thick * (0.7 + rough(x / 190, from + side) * 0.5) +
          rough(x / 420, from) * month * 0.7,
      ]
    })
  return (
    <>
      {middle < height - month && (
        <path
          d={area([...vein(-1), ...vein(1).reverse()])}
          fill={SHADE}
          opacity={0.09}
        />
      )}
      <path d={lines + stones} fill={SHADE} fillRule="evenodd" opacity={0.26} />
    </>
  )
}

type PocketProps = { mountain: Mountain; post: Post }

function Pocket({ mountain, post }: PocketProps) {
  const { y, width, phone, cut, cutAt } = mountain
  if (!post.end) return null
  const top = y(endOf(post.end))
  const bottom = y(startOf(post.start))
  const right = width - (phone ? 10 : Math.max(40, (width - cut) * 0.07))
  const round = phone ? 24 : 70
  const shape: Point[] = [
    ...seam(cutAt(top) + 1, right - round, top),
    [right - round * 0.35, top + round * 0.14],
    [right - 4, top + round * 0.6],
    ...Array.from({ length: 9 }, (_, i): Point => {
      const depth = top + round + ((bottom - top - round * 2) * i) / 8
      return [right + rough(i / 2, post.id.length) * (phone ? 4 : 18), depth]
    }),
    [right - 6, bottom - round * 0.5],
    [right - round * 0.4, bottom - round * 0.1],
    ...seam(right - round, cutAt(bottom) + 1, bottom),
  ]
  const under = shape.map(([x, depth]): Point => [x + (phone ? 4 : 8), depth])
  return (
    <>
      <path
        d={area([...shape, ...under.reverse()])}
        fill={SHADE}
        opacity={0.4}
      />
      <path d={area(shape)} fill={post.rock} />
      <path d={stroke(trace(shape), phone ? 2.8 : 4.5)} fill={INK} />
    </>
  )
}
