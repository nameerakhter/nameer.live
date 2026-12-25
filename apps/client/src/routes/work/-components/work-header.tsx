import { Link } from '@tanstack/react-router'

import { Caption } from '../../-components/caption'
import { SoundButton } from '../../-components/sound-button'
import { StarLink } from '../../-components/star-link'
import type { SoundControl } from '../../-components/use-sound'

type WorkHeaderProps = {
  sound: SoundControl
}

export function WorkHeader({ sound }: WorkHeaderProps) {
  return (
    <header className="pointer-events-none fixed inset-x-3 top-3 z-20 flex items-start justify-between *:pointer-events-auto md:inset-x-6 md:top-5">
      <Caption className="relative shrink-0 p-0!">
        <Link to="/" className="block px-1.5 py-1 md:px-2.5 md:py-1.5">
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
          className="flex items-center gap-3 text-[15px] font-semibold whitespace-nowrap *:inline-flex *:min-h-11 *:items-center max-[25rem]:gap-2.5 max-[25rem]:text-sm md:gap-6 md:text-base"
        >
          <Link
            to="/"
            className="underline-offset-4 hover:underline max-[22rem]:hidden!"
          >
            <span className="max-md:sr-only">Back to the&nbsp;</span>
            <span className="max-md:capitalize">story</span>
          </Link>
          <a href="#projects" className="underline-offset-4 hover:underline">
            Projects
          </a>
          <a href="#career" className="underline-offset-4 hover:underline">
            Career
          </a>
          <Link
            to="/"
            hash="contact"
            className="underline-offset-4 hover:underline"
          >
            Contact
          </Link>
          <StarLink />
          <SoundButton sound={sound} />
        </nav>
      </Caption>
    </header>
  )
}
