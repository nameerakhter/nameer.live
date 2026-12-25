import type { ShotName } from '../../../-components/story/player'

import { LEGS, SCREENS } from './journey'

const PLACES: readonly (readonly [stop: string, sound: ShotName])[] = [
  ['start', 'cover'],
  ['plutosone', 'rain'],
  ['iit-roorkee', 'mill'],
  ['bridge', 'tree'],
  ['prodios-labs', 'doors'],
  ['ask-monal', 'road'],
  ['taxida', 'taxi'],
]

type SoundMarkersProps = {
  riding: boolean
}

export function SoundMarkers({ riding }: SoundMarkersProps) {
  return PLACES.map(([stop, sound], index) => (
    <span
      key={sound}
      data-shot={sound}
      aria-hidden
      className="absolute"
      style={{ top: riding ? placeOf(stop) : index ? '100%' : 0 }}
    />
  ))
}

function placeOf(stop: string) {
  const leg = LEGS.find(({ id }) => id === stop)
  return `${((leg?.start ?? 0) / (SCREENS + 1)) * 100}%`
}
