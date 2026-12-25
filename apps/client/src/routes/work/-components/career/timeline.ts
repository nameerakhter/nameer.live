import { CAREER, type Job } from './career-data'

export type Span = { from: number; to: number }
export type Section = Span & { job: Job; side: boolean }

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
]
const ORIGIN = Math.min(...CAREER.map((job) => absolute(job.start)))

export const NOW = monthsAt(new Date())

export const SECTIONS: readonly Section[] = CAREER.map((job) => {
  const from = monthOf(job.start)
  return { job, from, to: endOf(job, NOW), side: startsInside(from) }
})

export const OPEN_TRACK: readonly Span[] = openTrack(SECTIONS)

export function monthOf(date: string) {
  return absolute(date) - ORIGIN
}

export function endOf(job: Job, now: number) {
  return job.end ? monthOf(job.end) + 1 : now
}

export function monthsAt(date: Date) {
  const days = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
  return (
    date.getFullYear() * 12 +
    date.getMonth() -
    ORIGIN +
    (date.getDate() - 1) / days
  )
}

export function yearAndMonth(month: number) {
  const value = Math.floor(month + 1e-6) + ORIGIN
  return { year: Math.floor(value / 12), month: ((value % 12) + 12) % 12 }
}

export function dateName(month: number) {
  const date = yearAndMonth(month)
  return `${MONTHS[date.month]} ${date.year}`
}

export function monthsLong({ from, to }: Span) {
  const count = Math.max(1, Math.ceil(to - from - 1e-6))
  return count === 1 ? '1 month' : `${count} months`
}

export function sectionOf(id: string) {
  const section = SECTIONS.find(({ job }) => job.id === id)
  if (!section) throw new Error(`No job: ${id}`)
  return section
}

export function openTrack(spans: readonly Span[]) {
  const gaps: Span[] = []
  let reached = 0
  for (const { from, to } of [...spans].sort((a, b) => a.from - b.from)) {
    if (from > reached) gaps.push({ from: reached, to: from })
    reached = Math.max(reached, to)
  }
  return gaps
}

function absolute(date: string) {
  const [year, month] = date.split('-').map(Number)
  return year * 12 + month - 1
}

function startsInside(from: number) {
  return CAREER.some(
    (job) => monthOf(job.start) < from && endOf(job, Infinity) > from,
  )
}
