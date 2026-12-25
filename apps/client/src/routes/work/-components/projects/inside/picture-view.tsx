import { closeRect, wideRect } from '../fit'
import type { Frame, Rect } from '../reels'
import type { Show } from '../shows'

declare module 'react' {
  interface CSSProperties {
    [name: `--${string}`]: string | number | undefined
  }
}

type PictureViewProps = {
  show: Show
  frame: number
  onStep: (way: number) => void
  onLive: () => void
}

export function PictureView(props: PictureViewProps) {
  const { show, frame, onStep, onLive } = props
  const picture = show.frames[frame] ?? show.frames[0]
  const count = show.frames.length

  return (
    <div className="inside-view">
      <p className="inside-label">
        {show.replay
          ? 'Replay, from real screenshots'
          : 'Pictures of the real product'}
      </p>
      <div data-pane className="inside-pane">
        <div key={picture.src} className="picture" style={measure(picture)}>
          <img
            src={picture.src}
            width={picture.width}
            height={picture.height}
            alt={picture.caption}
          />
          {picture.ring && (
            <span
              key={frame}
              aria-hidden
              className="picture-ring"
              style={place(picture.ring)}
            />
          )}
        </div>
      </div>
      <div className="inside-bar">
        <CrankButton label="Previous picture" way={-1} onStep={onStep} />
        <p
          aria-live="polite"
          className="min-w-0 flex-1 text-[15px]/snug md:text-base/snug"
        >
          <span className="font-semibold">
            {frame + 1} of {count}.
          </span>{' '}
          {picture.caption}
        </p>
        {show.live && (
          <button
            type="button"
            onClick={onLive}
            className="ink-button hidden bg-paper-lamp lg:block"
          >
            Run the live site
          </button>
        )}
        <CrankButton label="Next picture" way={1} onStep={onStep} />
      </div>
    </div>
  )
}

type CrankButtonProps = {
  label: string
  way: 1 | -1
  onStep: (way: number) => void
}

function CrankButton({ label, way, onStep }: CrankButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={() => onStep(way)}
      className="crank-button"
    >
      <svg
        viewBox="0 0 48 48"
        aria-hidden
        className={way < 0 ? '-scale-x-100' : undefined}
        fill="none"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M37.6 18.2A15.4 15.4 0 1 0 39 27.4" />
        <path d="m38.9 9.6-.8 9.2-9-1.4" />
        <path d="m19.6 17.6 10.3 6.7-10.6 6.3Z" fill="currentColor" />
      </svg>
    </button>
  )
}

const place = ([x, y, w, h]: Rect) => ({
  left: `${x * 100}%`,
  top: `${y * 100}%`,
  width: `${w * 100}%`,
  height: `${h * 100}%`,
})

function measure(frame: Frame) {
  const [x, y, w, h] = wideRect(frame)
  const [cx, cy, cw, ch] = closeRect(frame)
  return {
    '--w': frame.width,
    '--h': frame.height,
    '--x': x + w / 2,
    '--y': y + h / 2,
    '--rw': w,
    '--rh': h,
    '--cx': cx + cw / 2,
    '--cy': cy + ch / 2,
    '--cw': cw,
    '--ch': ch,
  }
}
