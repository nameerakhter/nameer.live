import hindi from '@fontsource/yatra-one/files/yatra-one-devanagari-400-normal.woff2?url'

export async function loadBoardFonts() {
  const face = new FontFace('Yatra Hindi', `url(${hindi})`)
  document.fonts.add(face)
  await Promise.all([
    face.load().catch(() => undefined),
    document.fonts.load('100px "Yatra One"'),
  ])
}
