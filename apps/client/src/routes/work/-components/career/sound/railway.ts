import { World } from '../../../../-components/sound/world'

export const railway = new World(() =>
  import('./railway-sound').then(({ SOUND }) => SOUND),
)
