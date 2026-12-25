import { World } from '../../../../-components/sound/world'

export const bioscope = new World(() =>
  import('./world-sound').then(({ SOUND }) => SOUND),
)
