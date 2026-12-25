import { type Show, nextShow } from '../shows'

type ShowStoryProps = {
  show: Show
  live: boolean
  onLive: () => void
  onNext: () => void
}

export function ShowStory({ show, live, onLive, onNext }: ShowStoryProps) {
  return (
    <article className="inside-story">
      <h2
        id="inside-title"
        className="font-display text-[1.9rem]/none text-balance md:text-[clamp(2.1rem,3vw,3rem)]/none"
      >
        {show.title}
      </h2>
      <p className="mt-2 text-sm font-medium md:text-base">{show.role}</p>
      {show.result && (
        <p className="font-display mt-4 text-xl/snug md:mt-6 md:text-2xl/snug">
          {show.result}
        </p>
      )}
      {show.live && !live && (
        <button
          type="button"
          className="ink-button mt-4 self-start bg-paper-lamp lg:hidden"
          onClick={onLive}
        >
          Run the live site
        </button>
      )}
      <h3 className="mt-4 font-semibold md:mt-6">What it is</h3>
      <p className="mt-0.5">{show.what}</p>
      <h3 className="mt-3 font-semibold md:mt-4">What I did</h3>
      <p className="mt-0.5">{show.part}</p>
      <p className="mt-3 text-sm md:mt-4">{show.tags.join(' · ')}</p>
      <p className="mt-4 flex flex-wrap gap-x-5 gap-y-2 font-semibold">
        {show.links.map((link) => (
          <a
            key={link.href}
            href={link.href}
            target="_blank"
            rel="noreferrer"
            className="ink-link"
          >
            {link.label} ↗
          </a>
        ))}
      </p>
      <p className="mt-5 border-t-[2.5px] border-ink pt-3 md:mt-auto md:pt-4">
        Next reel:{' '}
        <button
          type="button"
          className="ink-link font-semibold"
          onClick={onNext}
        >
          {nextShow(show).title}
        </button>
      </p>
    </article>
  )
}
