import * as THREE from 'three'

import type { Product } from '../product-data'

import type { Frame, Machine } from './machine'

export type Rect = Frame['area']

export type Page = {
  element: HTMLElement
  product?: Product
  top: number
  travel: number
  stage: Rect
  notes: HTMLElement[]
  notesLeft: number
  active: number
  tall: number[]
  right: number
  summaryTop: number
}

const NOTE_GAP = 12

export function measurePages(
  root: HTMLElement,
  products: readonly Product[],
  start: number,
): Page[] {
  return [...root.querySelectorAll<HTMLElement>('[data-page]')].map(
    (element) => {
      const box = element.getBoundingClientRect()
      const frame =
        element.querySelector('[data-frame]')?.getBoundingClientRect() ?? box
      const area =
        element.querySelector('[data-stage]')?.getBoundingClientRect() ?? box
      const list = element
        .querySelector('[data-notes]')
        ?.getBoundingClientRect()
      const summary = element
        .querySelector('[data-summary]')
        ?.getBoundingClientRect()
      const covers =
        summary && summary.right > area.left && summary.left < area.right
      const summaryTop = covers ? summary.top : area.bottom
      return {
        element,
        product: products.find(({ id }) => id === element.dataset.page),
        top: box.top + window.scrollY - start,
        travel: Math.max(1, box.height - frame.height),
        stage: {
          x: area.left - frame.left,
          y: area.top - frame.top,
          width: area.width,
          height: area.height,
        },
        notes: [...element.querySelectorAll<HTMLElement>('[data-note]')],
        active: -1,
        tall: [],
        notesLeft: (list?.left ?? 0) - frame.left,
        summaryTop: Math.max(area.top + 90, summaryTop) - frame.top,
        right: (list?.right ?? area.right) - frame.left,
      }
    },
  )
}

export function placeNotes(
  page: Page,
  active: number,
  { anchors, camera }: Machine,
  screen: Frame['screen'],
) {
  const { notes } = page
  if (page.active !== active) {
    page.active = active
    notes.forEach((note, i) => note.toggleAttribute('data-on', i === active))
    page.tall = notes.map((note) => note.offsetHeight)
  }
  const spot = new THREE.Vector3()
  let free = 0
  notes.forEach((note, i) => {
    if (!anchors[i]) return
    spot.copy(anchors[i]).project(camera)
    const x = ((spot.x + 1) / 2) * screen.width
    const y = ((1 - spot.y) / 2) * screen.height
    const at = Math.max(y, free)
    free = at + page.tall[i] + NOTE_GAP
    const across = Math.max(0, page.notesLeft - x - NOTE_GAP)
    note.style.setProperty('--y', `${at.toFixed(1)}px`)
    note.style.setProperty('--reach', Math.hypot(across, at - y).toFixed(1))
    note.style.setProperty(
      '--slope',
      `${Math.atan2(at - y, across).toFixed(3)}rad`,
    )
  })
}
