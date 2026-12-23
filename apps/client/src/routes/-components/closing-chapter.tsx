import { CONTACT, EXPERIENCE } from './portfolio-data'
import { StillBackdrop } from './still-backdrop'

type ComponentProps = { still: boolean }

export function ClosingChapter({ still }: ComponentProps) {
  return (
    <div data-chapter className="relative isolate text-shadow-well">
      {still && <StillBackdrop name="closing" />}
      <section
        id="experience"
        aria-labelledby="experience-title"
        className="flex min-h-[130svh] flex-col justify-center bg-linear-to-r from-ink/80 to-ink/30 md:to-transparent md:to-70% px-gutter py-28"
      >
        <h2 id="experience-title" className="text-lead text-lamp">
          Experience
        </h2>
        <ol className="mt-6 flex flex-col gap-8">
          {EXPERIENCE.map((item) => (
            <li key={item.place}>
              <p className="font-display text-line">{item.place}</p>
              <p className="mt-1 text-lead">
                {item.title}, {item.year}
              </p>
            </li>
          ))}
        </ol>
      </section>
      <footer
        id="contact"
        className="flex min-h-svh flex-col justify-end bg-linear-to-t from-ink/85 to-transparent to-70% px-gutter pt-28 pb-12"
      >
        <h2 className="text-lead text-lamp">Contact</h2>
        <p className="mt-3 max-w-[20ch] font-display text-line text-balance">
          {CONTACT.availabilityNote}.
        </p>
        <div className="mt-8 flex flex-wrap items-baseline justify-between gap-x-10 gap-y-4">
          <p className="flex flex-wrap gap-x-10 gap-y-3 text-lead">
            <a href={`mailto:${CONTACT.email}`} className="link">
              {CONTACT.email}
            </a>
            <a href={CONTACT.github} className="link">
              GitHub
            </a>
            <a href={CONTACT.explainer} className="link">
              ML explainer
            </a>
          </p>
          <a href="/licenses.txt" className="link text-note text-sand">
            Credits
          </a>
        </div>
      </footer>
    </div>
  )
}
