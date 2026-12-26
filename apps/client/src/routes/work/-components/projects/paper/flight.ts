import type { Mail } from '../mail-parts'
import { liftSound, paperSound } from '../sound/papers'
import { post } from '../sound/world'

import type { PaperPlayer } from './paper-player'
import { picturesReady, printPage } from './print'

export type Flight = ReturnType<typeof startFlight>

type Stage = 'wait' | 'moving' | 'open'

const PATIENCE = 900
const COLOUR_ARRIVES = 420
const STRIP_OPENS = 260
const DOUBLE_PRESS = 400

export const loadPaper = () => import('./paper-player')

let warmed = false

export async function warmPaper() {
  if (warmed) return
  warmed = true
  const [{ warmUp }] = await Promise.all([import('./warm-up'), loadPaper()])
  await warmUp()
}

export function startFlight(
  dialog: HTMLDialogElement,
  mail: Mail,
  onLifted: () => void,
) {
  const find = (name: string) =>
    dialog.querySelector<HTMLElement>(`[data-${name}]`)!
  const page = find('page')
  const holder = find('paper')
  const scrim = find('scrim')
  const scroll = find('scroll')
  const item = document.querySelector<HTMLElement>(
    `[data-mail="${mail.id}"] [data-face]`,
  )
  const plain = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let player: PaperPlayer | undefined
  const picked = performance.now()
  let gone = false
  let closing = false
  let rested: (() => void) | undefined

  const stage = (name: Stage) => (dialog.dataset.stage = name)
  const dim = (progress: number) =>
    (scrim.style.opacity = String(Math.min(1, progress / 0.45)))

  function show() {
    dim(1)
    stage('open')
    onLifted()
  }

  async function prepare() {
    if (plain || !item) return undefined
    const [{ PaperPlayer }] = await Promise.all([
      loadPaper(),
      document.fonts.ready,
      Promise.race([
        Promise.all([picturesReady(page), picturesReady(item)]),
        new Promise((resolve) => window.setTimeout(resolve, PATIENCE)),
      ]),
    ])
    if (gone) return undefined
    const ratio = Math.min(window.devicePixelRatio, 2)
    const { left, top, width, height } = page.getBoundingClientRect()
    const canvas = document.createElement('canvas')
    holder.replaceChildren(canvas)
    return new PaperPlayer({
      canvas,
      plan: height > width ? mail.tall : mail.wide,
      sound: paperSound(mail),
      paper: Number.parseInt(mail.paper.slice(1), 16),
      inside: printPage(page, ratio),
      face: printPage(item, ratio * 1.6),
      sheet: { left, top, width, height },
      item: () => place(item),
      onMove: dim,
      onRest,
    })
  }

  function onRest(opened: boolean) {
    if (!opened) {
      post.cue('stamp', { level: 0.5 })
      rested?.()
      return
    }
    stage('open')
    const finished = player
    window.setTimeout(() => {
      if (player !== finished) return
      drop()
      holder.replaceChildren()
    }, COLOUR_ARRIVES)
  }

  async function open() {
    player = await prepare().catch(() => undefined)
    if (gone) return
    if (!player || closing) {
      post.cue(paperSound(mail))
      show()
      return
    }
    stage('moving')
    post.cue(liftSound(mail))
    player.open()
    onLifted()
  }

  async function close() {
    closing = true
    if (dialog.dataset.stage === 'wait') return
    const back = new Promise<void>((resolve) => (rested = resolve))
    if (dialog.dataset.stage === 'open') {
      if (item && !inSight(item))
        item.scrollIntoView({ block: 'center', behavior: 'instant' })
      drop()
      player = await prepare().catch(() => undefined)
      if (!player) {
        post.cue(paperSound(mail), { rate: 0.9 })
        await putAway()
        return
      }
      stage('moving')
      leaveStrip()
      player.close(1)
    } else player?.close()
    await back
  }

  function leaveStrip() {
    if (!scroll.scrollTop) return
    const { top } = scroll.getBoundingClientRect()
    holder.animate(
      [{ clipPath: `inset(${top}px 0 0)` }, { clipPath: 'inset(0)' }],
      { duration: STRIP_OPENS, easing: 'ease-out' },
    )
  }

  function putAway() {
    stage('wait')
    dim(0)
    return new Promise<void>((resolve) =>
      window.setTimeout(resolve, DOUBLE_PRESS),
    )
  }

  function skip() {
    if (closing || performance.now() - picked < DOUBLE_PRESS) return
    player?.skip()
  }

  function dispose() {
    gone = true
    drop()
    holder.replaceChildren()
  }

  function drop() {
    player?.dispose()
    player = undefined
  }

  return { open, show, close, dispose, skip }
}

function place(item: HTMLElement) {
  const piece = item.closest<HTMLElement>('[data-mail]')!
  const turn = Number.parseFloat(getComputedStyle(piece).rotate) || 0
  const before = piece.style.rotate
  piece.style.rotate = '0deg'
  const { left, top, width, height } = item.getBoundingClientRect()
  piece.style.rotate = before
  return { box: { left, top, width, height }, turn }
}

function inSight(item: HTMLElement) {
  const { top, bottom } = item.getBoundingClientRect()
  return top > 0 && bottom < window.innerHeight
}
