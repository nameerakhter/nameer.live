import type { LookInside } from './projects-section'
import { SHOWS, type Show, kindOf, leadsLive } from './shows'

type ProgrammeProps = {
  onLook: LookInside
}

export function Programme({ onLook }: ProgrammeProps) {
  return (
    <div className="border-t-4 border-ink bg-paper-cream px-4 py-10 md:px-10 md:py-16">
      <div className="mx-auto max-w-328">
        <h2 className="font-display text-3xl md:text-5xl">
          All nine, in plain words
        </h2>
        <ul className="mt-5 md:mt-8">
          {SHOWS.map((show) => (
            <ProgrammeRow key={show.id} show={show} onLook={onLook} />
          ))}
        </ul>
      </div>
    </div>
  )
}

type ProgrammeRowProps = {
  show: Show
  onLook: LookInside
}

function ProgrammeRow({ show, onLook }: ProgrammeRowProps) {
  const { print } = show
  const live = leadsLive(show)
  return (
    <li className="programme-row">
      <button
        type="button"
        onClick={() => onLook(show)}
        aria-label={`Look inside: ${show.title}`}
        className="programme-print"
        style={{ backgroundColor: show.paper }}
      >
        <img
          src={print.src}
          width={print.width}
          height={print.height}
          alt=""
          loading="lazy"
        />
      </button>
      <div>
        <h3 className="font-display text-2xl/tight md:text-3xl/tight">
          {show.title}
        </h3>
        <p className="mt-1 text-sm font-medium">{show.role}</p>
        <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 font-semibold">
          <button
            type="button"
            className="ink-link"
            onClick={() => onLook(show, live)}
          >
            {live
              ? 'Run the live site'
              : `See the ${kindOf(show).toLowerCase()}`}
          </button>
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
      </div>
      <div className="max-w-[62ch] text-[15px]/snug  md:text-[17px]/normal">
        {show.result && (
          <p className="font-display mb-2 text-xl/snug md:text-2xl/snug">
            {show.result}
          </p>
        )}
        <p>{show.what}</p>
        <p className="mt-2">{show.part}</p>
        <p className="mt-2 text-sm">{show.tags.join(' · ')}</p>
      </div>
    </li>
  )
}
