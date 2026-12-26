import type { ShotName } from './story/player'

type ChapterStillProps = {
  shot: ShotName
}

export function ChapterStill({ shot }: ChapterStillProps) {
  return (
    <picture>
      <source
        media="(min-aspect-ratio: 1/2) and (max-aspect-ratio: 1/1)"
        srcSet={`/story/${shot}-short.webp`}
      />
      <source
        media="(max-aspect-ratio: 1/1)"
        srcSet={`/story/${shot}-tall.webp`}
      />
      <img
        src={`/story/${shot}.webp`}
        alt=""
        loading={shot === 'cover' ? 'eager' : 'lazy'}
        decoding="sync"
        className="absolute inset-x-0 top-0 h-lvh w-full bg-paper-cream object-cover portrait:object-top"
      />
    </picture>
  )
}
