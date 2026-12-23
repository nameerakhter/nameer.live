const SIZE = 512

export const grain = () => {
  const tile = document.createElement('canvas')
  tile.width = tile.height = SIZE
  const pen = tile.getContext('2d')
  if (!pen) return ''
  const image = pen.createImageData(SIZE, SIZE)
  for (let k = 0; k < image.data.length; k += 4) {
    const v = 128 + (Math.random() - 0.5) * 62
    image.data.set([v, v, v, 255], k)
  }
  pen.putImageData(image, 0, 0)
  for (let k = 0; k < 420; k++) {
    pen.fillStyle =
      Math.random() < 0.5 ? 'rgba(255,255,255,.16)' : 'rgba(0,0,0,.2)'
    pen.beginPath()
    pen.ellipse(
      Math.random() * SIZE,
      Math.random() * SIZE,
      Math.random() * 1.6 + 0.3,
      Math.random() + 0.3,
      Math.random() * 3,
      0,
      7,
    )
    pen.fill()
  }
  return tile.toDataURL('image/png')
}
