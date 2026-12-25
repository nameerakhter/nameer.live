import type { Frame, Mail } from './mail-parts'

type ScreenProps = {
  mail: Mail
  frame: Frame
}

export function Screen({ mail, frame }: ScreenProps) {
  const row = mail.id === 'stray-reporter'
  const tall = frame.tall ?? (row ? undefined : frame.images)

  return (
    <div className="screen relative overflow-hidden">
      {(['wide', 'tall'] as const).map((shape) => (
        <div key={shape} className={`screen-${shape} absolute inset-0`}>
          {(shape === 'wide' ? frame.images : (tall ?? frame.images)).map(
            (src) => (
              <img
                key={src}
                src={src}
                alt={frame.label}
                data-printed={mail.paper}
                style={{
                  objectPosition:
                    shape === 'tall' && !frame.tall ? frame.focus : undefined,
                }}
                className={
                  row ? 'screen-phone' : `size-full ${fit(frame, shape)}`
                }
              />
            ),
          )}
        </div>
      ))}
      {frame.ring && (
        <svg
          key={frame.label}
          data-unprinted
          aria-hidden
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="screen-ring absolute"
          style={{
            left: `${frame.ring[0]}%`,
            top: `${frame.ring[1]}%`,
            width: `${frame.ring[2]}%`,
            height: `${frame.ring[3]}%`,
          }}
        >
          <path d="M12 6C40-3 78-1 94 8 103 30 101 72 95 93 70 103 28 102 6 95-3 70-2 28 7 8 20 2 34 1 48 2" />
        </svg>
      )}
    </div>
  )
}

const TALL_PICTURES = ['/work/ai-assistant/02-pgeta-chat.webp']

function fit(frame: Frame, shape: 'wide' | 'tall') {
  if (frame.whole && shape === 'tall') return 'bg-white object-contain'
  if (TALL_PICTURES.includes(frame.images[0])) return 'object-contain'
  return shape === 'wide'
    ? 'object-cover object-top'
    : 'object-cover object-top-left'
}
