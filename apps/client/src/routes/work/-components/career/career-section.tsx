import { useState } from 'react'

import './career.css'

import type { CareerSearch } from './career-search'
import { RideSection } from './ride-section'
import { SoundMarkers } from './sound-markers'
import { Timetable } from './timetable'

type CareerSectionProps = {
  view: CareerSearch['view']
}

export function CareerSection({ view }: CareerSectionProps) {
  const [calm] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [rides, setRides] = useState(canDraw)
  const shown = view ?? (calm ? 'timetable' : 'ride')

  const riding = shown === 'ride' && rides

  return (
    <div className="relative">
      <SoundMarkers riding={riding} />
      {riding ? (
        <RideSection still={calm} onFail={() => setRides(false)} />
      ) : (
        <Timetable rides={rides} />
      )}
    </div>
  )
}

function canDraw() {
  return 'WebGL2RenderingContext' in window
}
