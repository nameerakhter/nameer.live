import { World } from '../../../../-components/sound/world'

export const post = new World(() =>
  import('./world-sound').then(({ SOUND }) => SOUND),
)
