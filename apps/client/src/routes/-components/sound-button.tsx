import type { SoundControl } from './use-sound'

type SoundButtonProps = {
  sound: SoundControl
}

export function SoundButton({ sound }: SoundButtonProps) {
  return (
    <button
      type="button"
      data-sound
      aria-label="Sound"
      aria-pressed={sound.on}
      title={sound.on ? 'Turn the sound off' : 'Turn the sound on'}
      onClick={sound.toggle}
      className="grid size-11 place-items-center max-[21rem]:w-9"
    >
      <Horn on={sound.on} className="size-7" />
    </button>
  )
}

export function SoundInvitation({ sound }: SoundButtonProps) {
  return (
    <button
      type="button"
      data-sound
      onClick={sound.toggle}
      className="flex min-h-11 items-center gap-2 border-[2.5px] border-ink bg-paper-lamp py-1 pr-4 pl-2.5 font-semibold hover:bg-paper-wheat"
    >
      <Horn on={sound.on} className="size-7" />
      {sound.on ? 'Sound is on' : 'Walk with sound'}
    </button>
  )
}

type HornProps = {
  on: boolean
  className: string
}

function Horn({ on, className }: HornProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        d="M3.2 13.4c2.6.3 5.3-.2 7.4-1.6l6.6-5.6c1.5 5.9 1.6 13.4.2 19.5l-6.9-5.3c-2.2-1.3-4.7-1.7-7.2-1.3-.7-1.8-.7-3.9-.1-5.7Z"
        className="fill-paper-cream"
      />
      <path d="M7.3 19.3c-.2 2.3.3 4.7 1.5 6.7" />
      {on ? (
        <path d="M21.4 12.2c1.2 2.3 1.3 5 .1 7.5M25.3 8.6c2.7 4.5 2.8 10 .2 14.7" />
      ) : (
        <path d="m22 12.6 6.5 7.1M28.3 12.3l-6.2 7.6" />
      )}
    </svg>
  )
}
