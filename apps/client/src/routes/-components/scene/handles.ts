const YELLOW = '#f7a600'
const RED = '#e0301a'
const GREEN = '#12803c'
const INDIGO = '#2336ad'
const IVORY = '#f6ecd2'
const PINK = '#d81e6e'
const BLACK = '#191719'
const TEAL = '#0f9aa3'
export type Turn = readonly [height: number, bottom: number, top: number, round: number, color: string]
export const HANDLES: Record<string, readonly Turn[]> = {
  counter: [
    [0.16, 0.62, 0.62, 5, BLACK],
    [0.3, 0.5, 0.34, 8, IVORY],
    [0.72, 0.3, 0.42, 9, RED],
    [0.12, 0.5, 0.5, 4, IVORY],
    [1.02, 0.62, 0.62, 2.1, RED],
  ],
  'apuni-sarkar': [
    [0.18, 0.66, 0.66, 5, INDIGO],
    [0.42, 0.56, 0.3, 8, YELLOW],
    [0.14, 0.42, 0.42, 3, RED],
    [0.62, 0.3, 0.36, 9, INDIGO],
    [0.14, 0.52, 0.52, 3, YELLOW],
    [0.82, 0.58, 0.5, 2.6, INDIGO],
    [0.24, 0.17, 0.17, 2, YELLOW],
  ],
  'chat-forge': [
    [0.2, 0.68, 0.68, 5, BLACK],
    [1.25, 0.44, 0.58, 6, GREEN],
    [0.14, 0.66, 0.66, 4, YELLOW],
    [0.5, 0.64, 0.5, 2.4, GREEN],
  ],
  'ai-assistant': [
    [0.16, 0.6, 0.6, 5, IVORY],
    [0.5, 0.5, 0.5, 2.2, PINK],
    [0.1, 0.36, 0.36, 3, IVORY],
    [0.5, 0.46, 0.46, 2.2, PINK],
    [0.1, 0.34, 0.34, 3, IVORY],
    [0.78, 0.5, 0.5, 2.1, PINK],
  ],
  'kumbh-2027': [
    [0.16, 0.66, 0.66, 5, RED],
    [0.3, 0.36, 0.26, 8, YELLOW],
    [0.92, 0.66, 0.6, 2.2, YELLOW],
    [0.16, 0.3, 0.42, 6, RED],
    [0.12, 0.5, 0.5, 4, YELLOW],
    [0.5, 0.34, 0.12, 2.6, RED],
  ],
  nhm: [
    [0.18, 0.64, 0.64, 5, YELLOW],
    [0.24, 0.52, 0.52, 5, TEAL],
    [0.12, 0.46, 0.46, 4, IVORY],
    [0.24, 0.46, 0.46, 5, TEAL],
    [0.12, 0.41, 0.41, 4, IVORY],
    [0.24, 0.42, 0.42, 5, TEAL],
    [0.12, 0.42, 0.42, 4, IVORY],
    [0.7, 0.6, 0.6, 2.3, TEAL],
  ],
  'stray-reporter': [
    [0.18, 0.66, 0.66, 5, YELLOW],
    [0.86, 0.5, 0.3, 7, RED],
    [0.12, 0.44, 0.44, 3, IVORY],
    [0.46, 0.7, 0.7, 2.6, YELLOW],
    [0.42, 0.42, 0.42, 2.1, RED],
  ],
  research: [
    [0.2, 0.7, 0.7, 5, IVORY],
    [0.5, 0.34, 0.34, 8, BLACK],
    [0.2, 0.6, 0.6, 3, IVORY],
    [0.3, 0.34, 0.34, 8, BLACK],
    [0.2, 0.6, 0.6, 3, IVORY],
    [0.62, 0.46, 0.46, 2.2, BLACK],
  ],
  name: [
    [0.22, 1.0, 1.0, 5, BLACK],
    [0.5, 0.82, 0.5, 8, YELLOW],
    [0.8, 0.46, 0.6, 9, RED],
    [0.18, 0.74, 0.74, 4, YELLOW],
    [1.35, 0.92, 0.92, 2.1, RED],
  ],
}

