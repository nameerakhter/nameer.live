import type { Drawings } from '../../../../../-components/story/figures'
import type { Floor } from '../parts'

import { assistantFloors } from './ai-assistant'
import { apuniFloors } from './apuni-sarkar'
import { chatForgeFloors } from './chat-forge'
import { kumbhFloors } from './kumbh'
import { explainerFloors } from './ml-explainer'
import { nhmFloors } from './nhm'
import { researchFloors } from './research'
import { strayFloors } from './stray-reporter'
import { taxidaFloors } from './taxida'

export const FLOORS: Record<string, (drawings: Drawings) => readonly Floor[]> =
  {
    taxida: () => taxidaFloors,
    'apuni-sarkar': () => apuniFloors,
    'chat-forge': chatForgeFloors,
    'ai-assistant': assistantFloors,
    'kumbh-2027': () => kumbhFloors,
    nhm: () => nhmFloors,
    'stray-reporter': strayFloors,
    research: () => researchFloors,
    'ml-explainer': () => explainerFloors,
  }
