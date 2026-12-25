import type { LookInside } from './projects-section'
import { SHOWS, type Show, kindOf, leadsLive, nextShow } from './shows'

type ReelPickerProps = {
  show: Show
  onChoose: (show: Show) => void
  onLook: LookInside
}

export function ReelPicker({ show, onChoose, onLook }: ReelPickerProps) {
  return (
    <div className="booth-slab">
      <span aria-hidden className="booth-slab-paper" />
      <h2
        id="projects-title"
        className="font-display text-[1.7rem] leading-none md:text-[clamp(2.2rem,3.4vw,3.4rem)]"
      >
        Projects
      </h2>
      <p className="booth-intro mt-2 hidden max-w-[42ch] text-lg/snug min-[1200px]:block">
        Nine reels, one for each thing I have worked on. Turn the crank or pick
        a name, then look inside to see the real product.
      </p>
      <ul className="booth-reels" aria-label="Choose a reel">
        {SHOWS.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              aria-pressed={item === show}
              onClick={() => onChoose(item)}
              className="booth-reel"
            >
              {item.title}
            </button>
          </li>
        ))}
      </ul>
      <div aria-live="polite" className="booth-chosen">
        <h3 className="booth-title font-display text-2xl/tight md:text-[clamp(1.6rem,2.3vw,2.3rem)]/tight">
          {show.title}
        </h3>
        <p className="mt-1 text-sm font-medium">{show.role}</p>
        <p className="booth-words mt-2 text-[15px]/snug md:mt-3 md:text-lg/normal">
          {show.what}
        </p>
        {show.result && (
          <p className="booth-words mt-2 text-base/snug font-semibold md:text-lg/snug">
            {show.result}
          </p>
        )}
      </div>
      <div className="booth-actions mt-4 flex flex-wrap items-center gap-x-5 gap-y-2.5 font-semibold md:mt-5">
        <button
          type="button"
          className="ink-button bg-paper-lamp"
          onClick={() => onLook(show)}
        >
          Look inside
        </button>
        {leadsLive(show) ? (
          <button
            type="button"
            className="ink-link py-2"
            onClick={() => onLook(show, true)}
          >
            Run it live
          </button>
        ) : (
          <span className="text-sm font-medium">{kindOf(show)}</span>
        )}
        <button
          type="button"
          className="ink-link py-2 md:hidden"
          onClick={() => onChoose(nextShow(show))}
        >
          Next
        </button>
      </div>
    </div>
  )
}
