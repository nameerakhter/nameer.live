import type { ShotName } from '../story/player'

export type Cue =
  | 'arrive'
  | 'bell'
  | 'breath'
  | 'creak'
  | 'door'
  | 'fault'
  | 'heavy'
  | 'horn'
  | 'knock'
  | 'letter'
  | 'page'
  | 'step'
  | 'stone'
  | 'temple'
  | 'tick'
  | 'whine'
  | 'wings'

export type CuePlace = ShotName | 'page' | 'nowhere'

type CueListener = (cue: Cue, place: CuePlace, note: number) => void

let place: CuePlace = 'page'
let listener: CueListener | undefined

export function cue(name: Cue, note = 0) {
  listener?.(name, place, note)
}

export function cuesFrom(next: CuePlace) {
  place = next
}

export function onCue(next: CueListener | undefined) {
  listener = next
}
