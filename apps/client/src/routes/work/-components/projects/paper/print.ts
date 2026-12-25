const INK = '#231545'

export function printPage(root: HTMLElement, scale: number) {
  const turned = root.style.rotate
  root.style.rotate = '0deg'
  const box = root.getBoundingClientRect()
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(box.width * scale)
  canvas.height = Math.round(box.height * scale)
  const context = canvas.getContext('2d')
  if (!context) return canvas
  context.scale(canvas.width / box.width, canvas.height / box.height)
  context.translate(-box.left, -box.top)
  draw(context, root)
  root.style.rotate = turned
  return canvas
}

export function picturesReady(root: HTMLElement) {
  return Promise.all(
    [...root.querySelectorAll('img')].map((image) =>
      image.decode().catch(() => undefined),
    ),
  )
}

function draw(context: CanvasRenderingContext2D, node: Element) {
  const style = getComputedStyle(node)
  if (style.display === 'none' || node.hasAttribute('data-unprinted')) return
  const box = node.getBoundingClientRect()
  if (style.backgroundColor !== 'rgba(0, 0, 0, 0)') {
    context.fillStyle = style.backgroundColor
    context.fillRect(box.left, box.top, box.width, box.height)
  }
  borders(context, style, box)
  if (node instanceof HTMLImageElement) picture(context, node, style, box)
  for (const child of node.childNodes) {
    if (child instanceof Element) draw(context, child)
    else if (child instanceof Text) words(context, child, style)
  }
}

function borders(
  context: CanvasRenderingContext2D,
  style: CSSStyleDeclaration,
  box: DOMRect,
) {
  const [top, right, bottom, left] = [
    style.borderTopWidth,
    style.borderRightWidth,
    style.borderBottomWidth,
    style.borderLeftWidth,
  ].map(parseFloat)
  context.fillStyle = style.borderTopColor
  if (top) context.fillRect(box.left, box.top, box.width, top)
  if (bottom) context.fillRect(box.left, box.bottom - bottom, box.width, bottom)
  if (left) context.fillRect(box.left, box.top, left, box.height)
  if (right) context.fillRect(box.right - right, box.top, right, box.height)
}

function picture(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  style: CSSStyleDeclaration,
  box: DOMRect,
) {
  const { naturalWidth: w, naturalHeight: h } = image
  if (!w || !box.width) return
  const fit = style.objectFit === 'contain' ? Math.min : Math.max
  const scale =
    style.objectFit === 'fill' ? 0 : fit(box.width / w, box.height / h)
  const width = scale ? w * scale : box.width
  const height = scale ? h * scale : box.height
  const [x, y] = style.objectPosition.split(' ').map((v) => parseFloat(v) / 100)
  context.save()
  context.beginPath()
  context.rect(box.left, box.top, box.width, box.height)
  context.clip()
  const left = box.left + (box.width - width) * x
  const top = box.top + (box.height - height) * y
  if (image.dataset.printed) {
    context.fillStyle = image.dataset.printed
    context.fillRect(box.left, box.top, box.width, box.height)
    const print = inkPrint(image, width, height, image.dataset.printed)
    context.drawImage(print, left, top, width, height)
  } else context.drawImage(image, left, top, width, height)
  context.restore()
}

function inkPrint(
  image: HTMLImageElement,
  width: number,
  height: number,
  paper: string,
) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.min(image.naturalWidth, Math.round(width * 2))
  canvas.height = Math.round((canvas.width * height) / width)
  const context = canvas.getContext('2d')
  if (!context) return canvas
  const wash = (mode: GlobalCompositeOperation, color: string) => {
    context.globalCompositeOperation = mode
    context.fillStyle = color
    context.fillRect(0, 0, canvas.width, canvas.height)
  }
  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  wash('saturation', '#808080')
  wash('multiply', paper)
  wash('lighten', INK)
  context.globalCompositeOperation = 'destination-in'
  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  return canvas
}

function words(
  context: CanvasRenderingContext2D,
  node: Text,
  style: CSSStyleDeclaration,
) {
  const range = document.createRange()
  context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
  context.fillStyle = style.color
  context.textBaseline = 'alphabetic'
  const lined = style.textDecorationLine.includes('underline')
  for (const match of node.data.matchAll(/\S+/g)) {
    range.setStart(node, match.index)
    range.setEnd(node, match.index + match[0].length)
    const box = range.getBoundingClientRect()
    if (!box.width) continue
    const { fontBoundingBoxAscent } = context.measureText(match[0])
    const baseline = box.top + fontBoundingBoxAscent
    context.fillText(match[0], box.left, baseline)
    if (!lined) continue
    const size = parseFloat(style.fontSize)
    context.fillRect(box.left, baseline + size * 0.2, box.width, 2.5)
  }
}
