export const STAGE = { width: 560, height: 390 } as const

const INK_LINES = ['ink-line-1', 'ink-line-2', 'ink-line-3'] as const

type DemoStageProps = React.PropsWithChildren<{
  art: React.ReactNode
  moving?: React.ReactNode
  words?: React.ReactNode
  hint: string
}>

export function DemoStage({
  art,
  moving,
  words,
  hint,
  children,
}: DemoStageProps) {
  const viewBox = `0 0 ${STAGE.width} ${STAGE.height}`

  return (
    <div className="demo my-2.5 flex min-h-0 flex-1 flex-col md:my-5">
      <div className="demo-frame @container-size min-h-0 flex-1">
        <div className="demo-stage relative">
          {INK_LINES.map((line) => (
            <svg
              key={line}
              viewBox={viewBox}
              aria-hidden
              className={`ink-art ${line} absolute inset-0 size-full overflow-visible`}
            >
              <g>
                <svg width={STAGE.width} height={STAGE.height}>
                  {art}
                </svg>
                <rect
                  x={2}
                  y={2}
                  width={STAGE.width - 4}
                  height={STAGE.height - 4}
                  fill="none"
                />
              </g>
            </svg>
          ))}
          {moving && (
            <div aria-hidden className="absolute inset-0 overflow-clip">
              {moving}
            </div>
          )}
          <svg
            viewBox={viewBox}
            aria-hidden
            className="ink-words absolute inset-0"
          >
            {words}
          </svg>
          {children}
        </div>
      </div>
      <p
        aria-live="polite"
        className="mt-1.5 text-[13px]/tight md:mt-2 md:text-sm"
      >
        {hint}
      </p>
    </div>
  )
}

type InkLayerProps = React.PropsWithChildren<{ className: string }>

export function InkLayer({ className, children }: InkLayerProps) {
  return (
    <div className={`ink-layer absolute inset-0 ${className}`}>
      <svg viewBox={`0 0 ${STAGE.width} ${STAGE.height}`} className="size-full">
        <g className="ink-still">{children}</g>
      </svg>
    </div>
  )
}

type HotspotProps = React.PropsWithChildren<{
  box: readonly [x: number, y: number, width: number, height: number]
  label?: string
  pressed?: boolean
  className?: string
  onClick: () => void
}>

export function Hotspot({
  box,
  label,
  pressed,
  className = '',
  onClick,
  children,
}: HotspotProps) {
  const [x, y, width, height] = box

  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      onClick={onClick}
      style={{
        left: `${(x / STAGE.width) * 100}%`,
        top: `${(y / STAGE.height) * 100}%`,
        width: `${(width / STAGE.width) * 100}%`,
        height: `${(height / STAGE.height) * 100}%`,
      }}
      className={`absolute ${className}`}
    >
      {children}
    </button>
  )
}
