import { cn, type WithBasicProps } from '@/lib/utils'

type FloorSectionProps = WithBasicProps<
  React.PropsWithChildren<{
    id: string
    floor: string
  }>
>

export default function FloorSection({
  id,
  floor,
  className,
  style,
  children,
}: FloorSectionProps) {
  return (
    <section id={id} className={cn('floor relative', floor)} style={style}>
      <div
        aria-hidden
        className="floor sticky top-0 z-1 h-[72px] bg-inherit max-md:h-[68px]"
      />
      <div className={cn('px-gutter pt-8 pb-24 md:pb-32', className)}>
        {children}
      </div>
    </section>
  )
}
