import { useState } from 'react'

import type { CaseImageSlot } from './portfolio-data'

import { cn, type WithBasicProps } from '@/lib/utils'

type ScreenMatProps = WithBasicProps<{
  title: string
  images: readonly CaseImageSlot[]
  frame: string
  isDoor?: boolean
}>

export default function ScreenMat({
  title,
  images,
  frame,
  isDoor,
  className,
  style,
}: ScreenMatProps) {
  const [current, setCurrent] = useState(0)
  const image = images[current]

  return (
    <figure
      data-solid
      data-crowd={isDoor ? 'door' : undefined}
      className={cn('flex flex-col gap-3', className)}
      style={style}
    >
      <div
        role="group"
        aria-label={`${title} screens`}
        className="flex flex-wrap gap-x-4 gap-y-1"
      >
        {images.map((item, index) => (
          <button
            key={item.path}
            type="button"
            aria-pressed={index === current}
            className="floor-tab"
            onClick={() => setCurrent(index)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className={cn('mat relative overflow-hidden', frame)}>
        <img
          key={image.path}
          src={image.path}
          alt={image.label}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 size-full object-contain p-1.5 md:p-2.5"
        />
      </div>
    </figure>
  )
}
