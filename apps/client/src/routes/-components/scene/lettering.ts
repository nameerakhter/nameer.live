export type Ctx = CanvasRenderingContext2D

export const DISPLAY = '"Rozha One"'
export const TEXT = '"Anek Latin Variable"'
export const PRINTED = '#1d3a2a'
const TALL = 1.2

type Lettering = {
  size: number
  weight?: number
  family?: string
}

export function write(ctx: Ctx, value: string, x: number, y: number, { size, weight = 500, family = TEXT }: Lettering) {
  setFont(ctx, weight, family)
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(size / 100, (size / 100) * TALL)
  ctx.fillText(value, 0, 0)
  ctx.restore()
}

export function measure(ctx: Ctx, value: string, { size, weight = 500, family = TEXT }: Lettering) {
  setFont(ctx, weight, family)
  return (ctx.measureText(value).width * size) / 100
}

export function writeParagraph(ctx: Ctx, value: string, x: number, y: number, width: number, leading: number, lettering: Lettering) {
  let line = ''
  let bottom = y
  for (const word of value.split(' ')) {
    const next = line ? `${line} ${word}` : word
    if (line && measure(ctx, next, lettering) > width) {
      write(ctx, line, x, bottom, lettering)
      bottom += leading
      line = word
    } else line = next
  }
  write(ctx, line, x, bottom, lettering)
  return bottom + leading
}

function setFont(ctx: Ctx, weight: number, family: string) {
  ctx.font = `${family === DISPLAY ? 400 : weight} 100px ${family}`
}
