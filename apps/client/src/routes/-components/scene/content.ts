import { CONTACT, EXPERIENCE, type CaseImageSlot, type CaseStudy } from '../portfolio-data'
import { findStudy, sheetsOf, type Spot } from '../sheets'

import { drawFooter } from './footers'
import { placeLeadPrints, placePrints, type Heading, type Layout, type Place } from './layouts'
import { DISPLAY, measure, write, writeParagraph, type Ctx } from './lettering'
import { CONTACT_PAPER, EXPERIENCE_PAPER, HOME_PAPER, LOOKS } from './looks'
import { drawLine, drawStampHere } from './stock'

export type Content = {
  paper: string
  images: readonly CaseImageSlot[]
  arrange: (aspects: number[]) => { places: Place[]; seal: { x: number; z: number } }
  draw: (ctx: Ctx, aspects: number[]) => void
}

export function contentFor({ open, sheet = 1 }: Spot, layout: Layout): Content {
  const study = findStudy(open)
  if (study) return projectContent(study, sheet, layout)
  const plain = { images: [], arrange: () => ({ places: [], seal: layout.target }) }
  if (open === 'experience') return { ...plain, paper: EXPERIENCE_PAPER, draw: (ctx) => drawExperience(ctx, layout) }
  if (open === 'contact') return { ...plain, paper: CONTACT_PAPER, draw: (ctx) => drawContact(ctx, layout) }
  return { ...plain, paper: HOME_PAPER, draw: (ctx) => drawHome(ctx, layout) }
}

export function experienceRows({ portrait, height }: Layout) {
  const top = -height / 2
  return EXPERIENCE.map((item, i) => ({
    ...item,
    x: portrait ? -2.55 : -6.05,
    z: top + (portrait ? 3.6 + i * 2.3 : 3.0 + i * 1.5),
  }))
}

function projectContent(study: CaseStudy, sheet: number, layout: Layout): Content {
  const { paper } = LOOKS[study.id]
  const sheets = sheetsOf(study)
  const images = sheets[sheet - 1]
  if (sheet === 1) {
    return {
      paper,
      images,
      arrange: (aspects) => ({ places: placeLeadPrints(aspects, layout), seal: layout.seal }),
      draw: (ctx) => drawProject(ctx, study, layout),
    }
  }
  return {
    paper,
    images,
    arrange: (aspects) => placePrints(aspects, layout),
    draw: (ctx, aspects) => drawFollowing(ctx, study.title, `Sheet ${sheet} of ${sheets.length}`, placePrints(aspects, layout).heading),
  }
}

function drawHome(ctx: Ctx, { portrait, width, target }: Layout) {
  const lines = portrait
    ? ['Software engineer.', 'I work on services', '1 crore people', 'use. Try it', 'by hand.']
    : ['Software engineer. I work on public', 'services that 1 crore people use.', 'Try doing that by hand.']
  const size = portrait ? 0.8 : 0.7
  const top = portrait ? 0.55 : 1.75
  lines.forEach((line, i) => write(ctx, line, -width / 2 + 0.75, top + i * size * 1.32, { size, weight: 600 }))
  drawStampHere(ctx, target, 'Stamp here')
}

function drawProject(ctx: Ctx, study: CaseStudy, { portrait, width, height }: Layout) {
  const left = -width / 2 + 0.75
  const column = portrait ? width - 1.4 : 6.5
  const lines = splitTitle(study.title)
  const widest = Math.max(...lines.map((line) => measure(ctx, line, { size: 1, family: DISPLAY })))
  const size = Math.min(portrait ? 1.08 : 1.4, column / widest)
  let y = -height / 2 + size * 1.05 + 0.25
  for (const line of lines) {
    write(ctx, line, left, y, { size, family: DISPLAY })
    y += size * 1.02
  }
  y -= size * 0.34
  write(ctx, `${study.role}, ${study.period}`, left, y, { size: 0.4, weight: 700 })
  y = writeParagraph(ctx, study.scope, left, y + 0.66, column, portrait ? 0.54 : 0.56, { size: 0.39 })
  ctx.globalAlpha = 0.8
  writeParagraph(ctx, study.tags.join(', '), left, y + 0.1, column, 0.46, { size: 0.33, weight: 600 })
  ctx.globalAlpha = 1
  drawFooter(ctx, study.id, left, height / 2 - 0.86, width - 1.5)
}

function drawFollowing(ctx: Ctx, title: string, sheet: string, { x, z, width }: Heading) {
  const size = Math.min(0.95, width / measure(ctx, title, { size: 1, family: DISPLAY }))
  write(ctx, title, x, z, { size, family: DISPLAY })
  if (width < 9) write(ctx, sheet, x, z + 0.68, { size: 0.42, weight: 700 })
  else write(ctx, sheet, x + measure(ctx, title, { size, family: DISPLAY }) + 0.35, z, { size: 0.42, weight: 700 })
}

function drawExperience(ctx: Ctx, layout: Layout) {
  const { portrait, width, height } = layout
  const left = -width / 2 + 0.75
  const right = width / 2 - 0.6
  write(ctx, 'Experience', left, -height / 2 + 1.5, { size: 1.3, family: DISPLAY })
  ctx.lineWidth = 0.03
  for (const { x, z, title, place } of experienceRows(layout)) {
    const start = x + 1.65
    drawLine(ctx, left, z + (portrait ? 1.05 : 0.74), right, z + (portrait ? 1.05 : 0.74))
    if (portrait) {
      const bottom = writeParagraph(ctx, title, start, z - 0.1, right - start, 0.62, { size: 0.5, weight: 700 })
      write(ctx, place, start, bottom, { size: 0.46 })
    } else {
      write(ctx, title, start, z + 0.26, { size: 0.72, weight: 700 })
      write(ctx, place, 3.7, z + 0.26, { size: 0.72 })
    }
  }
}

function drawContact(ctx: Ctx, { portrait, width, height, target }: Layout) {
  const left = -width / 2 + 0.75
  const right = portrait ? width / 2 - 0.6 : 3.9
  const top = -height / 2
  write(ctx, 'Contact', left, top + 1.5, { size: 1.3, family: DISPLAY })
  const fields = [
    ['Email', CONTACT.email],
    ['GitHub', CONTACT.github.replace('https://', '')],
    ['Status', CONTACT.availabilityNote],
  ]
  let y = top + (portrait ? 2.7 : 2.75)
  for (const [label, value] of fields) {
    write(ctx, label, left, y, { size: 0.38, weight: 700 })
    const bottom = writeParagraph(ctx, value, left, y + 0.78, right - left, 0.74, { size: portrait ? 0.62 : 0.66, weight: 500 })
    ctx.lineWidth = 0.03
    drawLine(ctx, left, bottom - 0.48, right, bottom - 0.48)
    y = bottom + 0.2
  }
  drawStampHere(ctx, target, 'Stamp to write')
}

function splitTitle(title: string) {
  const words = title.split(' ')
  const splits = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(' '), words.slice(i + 1).join(' ')])
  const longest = (lines: string[]) => Math.max(...lines.map((line) => line.length))
  return splits.sort((a, b) => longest(a) - longest(b))[0] ?? [title]
}
