import type { CaseImageSlot } from './portfolio-data'

import { cn, type WithBasicProps } from '@/lib/utils'

type ComponentProps = WithBasicProps<{
  images: readonly CaseImageSlot[]
  label: string
}>

export function ImageStrip({ images, label, className }: ComponentProps) {
  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className={cn('overflow-x-auto overscroll-x-contain', className)}
    >
      <ul className="flex w-max items-start gap-6 px-gutter pb-6 md:items-end md:gap-10">
        {images.map((image) => (
          <li key={image.path}>
            <figure style={{ maxWidth: image.width }}>
              <img
                src={image.path}
                alt={image.label}
                width={image.width}
                height={image.height}
                loading="lazy"
                decoding="async"
                className={cn(
                  'rounded-sm shadow-plate',
                  image.width > image.height
                    ? 'h-auto w-[min(84vw,60rem)]'
                    : 'h-[46svh] w-auto md:h-[min(60svh,36rem)]',
                )}
              />
              <figcaption className="mt-3 text-note text-sand">
                {image.label}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </div>
  )
}
