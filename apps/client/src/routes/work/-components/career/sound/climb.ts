import { World } from '../../../../-components/sound/world'

export const climb = new World(() =>
  import('./climb-sound').then(({ SOUND }) => SOUND),
)
