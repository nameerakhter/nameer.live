type CaptionProps = React.PropsWithChildren<{
  className?: string
}>

export function Caption({ className = 'relative', children }: CaptionProps) {
  return (
    <div data-caption className={`isolate px-5 py-3.5 text-ink ${className}`}>
      <span
        aria-hidden
        className="ink-box absolute inset-0 -z-10 border-[2.5px] border-ink bg-paper-cream"
      />
      {children}
    </div>
  )
}
