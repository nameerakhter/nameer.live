export type Look = {
  ink: string
  paper: string
  round: boolean
}

export const COUNTER_INK = '#c01f2e'
export const NAME_INK = '#3b17a6'
export const YEAR_INK = '#2a3fb5'
export const HOME_PAPER = '#b8d4ae'
export const EXPERIENCE_PAPER = '#e2c68e'
export const CONTACT_PAPER = '#a9cddb'

export const LOOKS: Record<string, Look> = {
  'apuni-sarkar': { ink: '#4a1fb0', paper: '#ecc9a4', round: true },
  'chat-forge': { ink: '#0a7a4b', paper: '#e9dc9c', round: true },
  'ai-assistant': { ink: '#a3123f', paper: '#b7d3dd', round: false },
  'kumbh-2027': { ink: '#c43a08', paper: '#c3d9b0', round: true },
  nhm: { ink: '#0b6470', paper: '#eebdb4', round: true },
  'stray-reporter': { ink: '#1c2fa8', paper: '#e6d3b1', round: true },
  research: { ink: '#20242c', paper: '#c9c5e0', round: true },
}
