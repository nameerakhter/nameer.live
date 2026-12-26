export type Month = `${number}-${number}`

const NAMES = [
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

export function startOf(month: Month) {
  const [year, number] = month.split('-').map(Number)
  return year * 12 + number - 1
}

export const endOf = (month: Month) => startOf(month) + 1

export function momentOf(date: Date) {
  const year = date.getFullYear()
  const month = date.getMonth()
  const days = new Date(year, month + 1, 0).getDate()
  return year * 12 + month + date.getDate() / days
}

export const monthName = (moment: number) => NAMES[Math.floor(moment) % 12]

export const yearOf = (moment: number) => Math.floor(moment / 12)

export const label = (moment: number) =>
  `${monthName(moment)}\u00a0${yearOf(moment)}`

export function period(start: Month, end?: Month) {
  return `${label(startOf(start))} to ${end ? label(startOf(end)) : 'now'}`
}

export const today = (date: Date) =>
  `${date.getDate()} ${monthName(date.getMonth())} ${date.getFullYear()}`
