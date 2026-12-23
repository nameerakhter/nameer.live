type PrintSectionProps = React.PropsWithChildren<{
  id: string
  label: string
  wideBeats?: number
  tallBeats?: number
}>

export default function PrintSection({
  id,
  label,
  wideBeats = 0,
  tallBeats = wideBeats,
  children,
}: PrintSectionProps) {
  return (
    <section
      id={id}
      aria-label={label}
      data-print={id}
      className="print"
      style={
        {
          '--wide-beats': wideBeats,
          '--tall-beats': tallBeats,
        } as React.CSSProperties
      }
    >
      <div className="caption">{children}</div>
    </section>
  )
}
