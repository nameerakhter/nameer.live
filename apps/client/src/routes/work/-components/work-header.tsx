import { Link } from '@tanstack/react-router'

import { Caption } from '../../-components/caption'
import { SoundButton } from '../../-components/sound-button'
import type { SoundControl } from '../../-components/use-sound'

type WorkHeaderProps = {
  sound: SoundControl
}

export function WorkHeader({ sound }: WorkHeaderProps) {
  return (
    <header className="pointer-events-none fixed inset-x-3 top-3 z-20 flex items-start justify-between *:pointer-events-auto md:inset-x-6 md:top-5">
      <Caption className="relative shrink-0 px-1.5! py-1! md:px-2.5! md:py-1.5!">
        <Link to="/" className="block">
          <img
            src="/logo/mark.svg"
            alt="Nameer, back to the story"
            width={46}
            height={48}
            className="h-9 w-auto md:h-12"
          />
        </Link>
      </Caption>
      <Caption className="relative py-0! pr-0.5! pl-3! md:pr-2! md:pl-4!">
        <nav
          aria-label="Main"
          className="flex items-center gap-3 *:inline-flex *:min-h-11 *:items-center text-[15px] font-semibold whitespace-nowrap md:gap-6 md:text-base"
        >
          <Link to="/" className="underline-offset-4 hover:underline">
            Back to the story
          </Link>
          <Link
            to="/"
            hash="contact"
            className="max-[22rem]:hidden! underline-offset-4 hover:underline"
          >
            Contact
          </Link>
          <SoundButton sound={sound} />
        </nav>
      </Caption>
    </header>
  )
}
