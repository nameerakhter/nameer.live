import { World } from '../../../../-components/sound/world'

export const bench = new World(() =>
  import('./world-sound').then(({ SOUND }) => SOUND),
)
