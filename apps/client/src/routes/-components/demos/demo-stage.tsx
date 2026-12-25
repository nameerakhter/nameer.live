export const STAGE = { width: 560, height: 390 } as const

type DemoStageProps = React.PropsWithChildren<{
  art: React.ReactNode
  words?: React.ReactNode
  hint: string
}>

export function DemoStage({ art, words, hint, children }: DemoStageProps) {
  const viewBox = `0 0 ${STAGE.width} ${STAGE.height}`

  return (
    <div className="my-2.5 flex min-h-0 flex-1 flex-col md:my-5 md:max-h-[min(29vw,43svh)]">
      <div className="@container-size min-h-0 flex-1">
        <div className="demo-stage relative">
          <svg
            viewBox={viewBox}
            aria-hidden
            className="ink-art absolute inset-0"
          >
            {art}
          </svg>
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
