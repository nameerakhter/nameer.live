import type { ShotName } from './story/player'

type ChapterStillProps = {
  shot: ShotName
}

export function ChapterStill({ shot }: ChapterStillProps) {
  return (
    <picture>
      <source
        media="(max-aspect-ratio: 1/1)"
        srcSet={`/story/${shot}-tall.webp`}
      />
      <img
        src={`/story/${shot}.webp`}
        alt=""
        className="absolute inset-0 size-full object-cover"
      />
    </picture>
  )
}
