import { closeRect, wideRect } from '../fit'
import type { Frame, Rect } from '../reels'

declare module 'react' {
  interface CSSProperties {
    [name: `--${string}`]: string | number | undefined
  }
}

type PictureProps = {
  frame: Frame
  ringKey?: number
}

export function Picture({ frame, ringKey }: PictureProps) {
  return (
    <div className="picture" style={measure(frame)}>
      <img
        src={frame.src}
        width={frame.width}
        height={frame.height}
        alt={frame.caption}
      />
      {frame.ring && (
        <span
          key={ringKey}
          aria-hidden
          className="picture-ring"
          style={place(frame.ring)}
        />
      )}
    </div>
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
