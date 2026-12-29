import { MAIL_FROM_JOBS } from './mail-from-jobs'
import { MAIL_OF_MY_OWN } from './mail-of-my-own'

const STRONGEST_FIRST = [
  'taxida',
  'apuni-sarkar',
  'ai-assistant',
  'research',
  'nhm',
  'mjr-exports',
  'nineteen-models',
  'ml-explainer',
  'chat-forge',
  'kumbh-2027',
  'stray-reporter',
]

export const MAIL = [...MAIL_FROM_JOBS, ...MAIL_OF_MY_OWN].sort(
  (a, b) => rank(a.id) - rank(b.id),
)

export const INSIDE = {
  live: 'Runs live inside',
  replay: 'Replay inside',
  pictures: 'Pictures inside',
} as const

export const findMail = (id: string | undefined) =>
  MAIL.find((mail) => mail.id === id)

function rank(id: string) {
  const place = STRONGEST_FIRST.indexOf(id)
  return place < 0 ? STRONGEST_FIRST.length : place
}
