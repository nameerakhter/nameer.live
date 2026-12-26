import { createLink, useMatch, useRouter } from '@tanstack/react-router'

import { Caption } from './caption'
import { SoundButton } from './sound-button'
import { useReached } from './use-reached'

type NavAnchorProps = React.ComponentProps<'a'> & {
  current: 'page' | 'location' | false
}

export function SiteHeader() {
  const onWork = useMatch({ from: '/work/', shouldThrow: false }) !== undefined
  const pastStart = useReached(onWork ? 'career' : 'contact')
  const router = useRouter()

  function followLink(event: React.MouseEvent<HTMLElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    if (!(event.target instanceof Element)) return
    const link = event.target.closest('a')
    if (!link) return
    if (link.href === window.location.href) {
      const place = document.getElementById(link.hash.slice(1))
      if (place) place.scrollIntoView()
      else window.scrollTo(0, 0)
      return focusPlace(link.hash)
    }
    const stop = router.subscribe('onRendered', () => {
      stop()
      focusPlace(link.hash)
    })
  }

  return (
    <header
      onClickCapture={followLink}
      className="pointer-events-none fixed inset-x-3 top-3 z-20 flex items-start justify-between gap-1 font-body text-ink antialiased *:pointer-events-auto md:inset-x-6 md:top-5"
    >
      <Caption className="relative shrink-0 p-0!">
        <LogoLink
          to="/"
          preload="intent"
          className="block px-1.5 py-1 md:px-2.5 md:py-1.5"
        >
          <img
            src="/logo/mark.svg"
            alt="Nameer, home"
            width={46}
            height={48}
            className="h-9 w-auto md:h-12"
          />
        </LogoLink>
      </Caption>
      <Caption className="relative py-0! pr-0.5! pl-1! md:pr-2! md:pl-2.5!">
        <nav
          aria-label="Main"
          className="flex flex-wrap items-center text-[15px] font-semibold whitespace-nowrap max-[24rem]:text-sm max-[22rem]:text-[13px] md:text-base"
        >
          <NavLink to="/" current={!onWork && !pastStart && 'page'}>
            Story
          </NavLink>
          <NavLink to="/work" current={onWork && !pastStart && 'page'}>
            Projects
          </NavLink>
          <NavLink
            to="/work"
            hash="career"
            current={onWork && pastStart && 'location'}
          >
            Career
          </NavLink>
          <NavLink
            to="/"
            hash="contact"
            current={!onWork && pastStart && 'location'}
          >
            Contact
          </NavLink>
          <SoundButton />
        </nav>
      </Caption>
    </header>
  )
}

/** The router marks each link to the open page, but the logo is never marked. */
const LogoLink = createLink(function LogoAnchor(
  props: React.ComponentProps<'a'>,
) {
  return <a {...props} aria-current={undefined} />
})

const NavLink = createLink(function NavAnchor({
  current,
  children,
  ...props
}: NavAnchorProps) {
  return (
    <a
      {...props}
      aria-current={current || undefined}
      className="nav-link flex min-h-11 items-center px-2 underline-offset-4 hover:underline max-[26rem]:px-1.5 max-[24rem]:px-1 max-[22rem]:px-[3px] md:px-3"
    >
      <span>{children}</span>
    </a>
  )
})

/** Keyboard and screen reader users go on from the place they opened. */
function focusPlace(hash: string) {
  const place = document.getElementById(hash.slice(1))?.closest('section')
  const target = place ?? document.querySelector('main')
  if (!target) return
  target.tabIndex = -1
  target.focus({ preventScroll: true })
}
