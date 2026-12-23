import { cn } from '@/lib/utils'

type ComponentProps = React.PropsWithChildren<{
  place: 'low' | 'high'
  side: 'left' | 'right'
}>

export function BeatBlock({ place, side, children }: ComponentProps) {
  return (
    <div className="h-beat">
      <div
        className={cn(
          'sticky top-0 flex h-svh px-gutter pt-28 pb-12 text-shadow-well',
          place === 'low' ? 'items-end' : 'items-start',
          side === 'right' && 'justify-end',
        )}
      >
        <div className="relative isolate before:absolute before:-inset-12 before:-z-10 before:rounded-full before:bg-ink/65 before:blur-3xl">
          {children}
        </div>
      </div>
    </div>
  )
}
