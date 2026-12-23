import { useState } from 'react'


import { setMuted } from './scene/sound'
import type { Spot } from './sheets'
import { TextButton } from './text-button'

import { cn, type WithBasicProps } from '@/lib/utils'

type ComponentProps = WithBasicProps<{
  spot: Spot
  onGo: (spot: Spot) => void
  onOpenWork: () => void
}>

export function DeskHeader({ className, spot, onGo, onOpenWork }: ComponentProps) {
  return (
    <header className={cn('pointer-events-none flex items-center justify-between px-edge py-1.5 max-[379px]:text-sm sm:py-3', spot.open === 'crore' && 'bg-floor', className)}>
      <TextButton className="font-bold" onClick={() => onGo({})}>
        <span>
          Nameer<span className="max-sm:sr-only"> Akhter</span>
        </span>
      </TextButton>
      <nav aria-label="Main" className="flex gap-3 min-[380px]:gap-4 sm:gap-7">
        <TextButton aria-haspopup="dialog" onClick={onOpenWork}>
          All work
        </TextButton>
        <TextButton aria-current={spot.open === 'experience' ? 'page' : undefined} onClick={() => onGo({ open: 'experience' })}>
          Experience
        </TextButton>
        <TextButton aria-current={spot.open === 'contact' ? 'page' : undefined} onClick={() => onGo({ open: 'contact' })}>
          Contact
        </TextButton>
        <SoundToggle />
      </nav>
    </header>
  )
}

function SoundToggle() {
  const [on, setOn] = useState(true)

  const toggle = () => {
    setMuted(on)
    setOn(!on)
  }

  return (
    <TextButton aria-label="Sound" aria-pressed={on} onClick={toggle}>
      {on ? 'Sound on' : 'Sound off'}
    </TextButton>
  )
}
