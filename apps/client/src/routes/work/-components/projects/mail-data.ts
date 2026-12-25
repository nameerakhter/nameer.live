import { MAIL_FROM_JOBS } from './mail-from-jobs'
import { MAIL_OF_MY_OWN } from './mail-of-my-own'

export const MAIL = [...MAIL_FROM_JOBS, ...MAIL_OF_MY_OWN]

export const INSIDE = {
  live: 'Runs live inside',
  replay: 'Replay inside',
  pictures: 'Pictures inside',
} as const

export const findMail = (id: string | undefined) =>
  MAIL.find((mail) => mail.id === id)
