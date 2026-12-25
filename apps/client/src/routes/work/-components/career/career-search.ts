export type CareerSearch = { view?: 'timetable' | 'ride' }

export function careerSearch(search: Record<string, unknown>): CareerSearch {
  const { view } = search
  return view === 'timetable' || view === 'ride' ? { view } : {}
}
