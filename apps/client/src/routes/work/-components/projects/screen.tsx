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
    </div>
  )
}

const TALL_PICTURES = ['/work/ai-assistant/02-pgeta-chat.webp']

function fit(frame: Frame, shape: 'wide' | 'tall') {
  if (TALL_PICTURES.includes(frame.images[0])) return 'object-contain'
  return shape === 'wide'
    ? 'object-cover object-top'
    : 'object-cover object-top-left'
}
