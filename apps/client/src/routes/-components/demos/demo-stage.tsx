import { usePhone } from './use-phone'

export const STAGE = { width: 560, height: 390 } as const
export const PHONE_HEIGHT = 275

const INK_LINES = ['ink-line-1', 'ink-line-2', 'ink-line-3'] as const

type Box = readonly [x: number, y: number, width: number, height: number]

export type Choice = {
  label: string
  detail?: string | number
  icon?: React.ReactNode
  box: Box
  pressed?: boolean
  className?: string
  onClick: () => void
}

type DemoStageProps = React.PropsWithChildren<{
  art: React.ReactNode
  moving?: React.ReactNode
  words?: React.ReactNode
  choices?: readonly Choice[]
  hint: string
  phoneTop?: number
}>

export function DemoStage({
  art,
  moving,
  words,
  choices = [],
  hint,
  phoneTop = 0,
  children,
}: DemoStageProps) {
  const phone = usePhone()
  const top = phone ? phoneTop : 0
  const height = phone ? PHONE_HEIGHT : STAGE.height
  const viewBox = `0 ${top} ${STAGE.width} ${height}`
  const board = {
    top: `${(-top / height) * 100}%`,
    height: `${(STAGE.height / height) * 100}%`,
  }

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
                <svg
                  y={top}
                  width={STAGE.width}
                  height={height}
                  viewBox={viewBox}
                >
                  {art}
                </svg>
                <rect
                  x={2}
                  y={top + 2}
                  width={STAGE.width - 4}
                  height={height - 4}
                  fill="none"
                />
              </g>
            </svg>
          ))}
          {moving && (
            <div aria-hidden className="absolute inset-0 overflow-clip">
              <div className="absolute inset-x-0" style={board}>
                {moving}
              </div>
            </div>
          )}
          <svg
            viewBox={viewBox}
            aria-hidden
            className="ink-words absolute inset-0"
          >
            {words}
          </svg>
          <div className="absolute inset-x-0" style={board}>
            {children}
            {!phone &&
              choices.map(({ label, detail, box, className, ...choice }) => (
                <Hotspot
                  key={label}
                  box={box}
                  className={`ink-choice ${detail === undefined ? '' : 'flex items-center justify-between'} ${className ?? ''}`}
                  {...choice}
                >
                  <span>{label}</span>
                  {detail !== undefined && (
                    <span className="font-display">{detail}</span>
                  )}
                </Hotspot>
              ))}
          </div>
        </div>
      </div>
      {phone && choices.length > 0 && (
        <div className="mt-1.5 flex flex-wrap gap-1">
          {choices.map(
            ({ label, detail, icon, pressed, className, onClick }) => (
              <button
                key={label}
                type="button"
                aria-pressed={pressed}
                onClick={onClick}
                className={`ink-choice flex min-h-11 flex-auto items-center justify-center gap-2 ${detail === undefined ? 'basis-0' : 'min-w-11 flex-col gap-0! px-0! whitespace-nowrap!'} ${className ?? ''}`}
              >
                {icon}
                <span>{label}</span>
                {detail !== undefined && (
                  <span className="font-display">{detail}</span>
                )}
              </button>
            ),
          )}
        </div>
      )}
      <p
        aria-live="polite"
        className="demo-hint mt-1.5 text-[13px]/tight md:mt-2 md:text-sm"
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
  box: Box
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
