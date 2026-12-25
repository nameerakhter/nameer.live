import { memo } from 'react'

import type { FindId } from '../career-data'
import { Boil } from '../drawn'

import { ChatForge } from './chat-forge'
import { CoinPress } from './coin-press'
import { BearingRig, StretchFrame, VirtualLab } from './internships'
import { Monal } from './monal'
import { DogShelter, FitBoard } from './personal'
import { ReportBoard } from './report-board'
import { ServiceDoors } from './service-doors'
import { AppCrane, BookingBell, FareDesk } from './taxida'
import { TentCity } from './tent-city'
import { TrainingClock } from './training-clock'

const DRAWINGS: Record<FindId, () => React.ReactNode> = {
  alerts: BookingBell,
  fares: FareDesk,
  'operator-app': AppCrane,
  'apuni-sarkar': ServiceDoors,
  'ask-monal': Monal,
  'mission-kiwi': CoinPress,
  nhm: TrainingClock,
  'e-office': ReportBoard,
  'chat-forge': ChatForge,
  kumbh: TentCity,
  bearings: BearingRig,
  'virtual-lab': VirtualLab,
  'payment-forms': StretchFrame,
  'ml-explainer': FitBoard,
  'stray-reporter': DogShelter,
}

type MachineProps = {
  id: FindId
  boil?: number
}

export const Machine = memo(function Machine({ id, boil = 0 }: MachineProps) {
  const Drawing = DRAWINGS[id]
  return (
    <Boil value={boil}>
      <Drawing />
    </Boil>
  )
})
