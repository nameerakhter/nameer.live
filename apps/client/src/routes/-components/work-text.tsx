import { CONTACT, EXPERIENCE, type CaseStudy } from './portfolio-data'

const LINK = 'font-bold text-ink underline decoration-1 underline-offset-4 hover:decoration-2'

export function WorkDetails({ study }: { study: CaseStudy }) {
  return (
    <div className="grid max-w-[58ch] gap-1.5">
      <p className="font-bold">
        {study.role}, {study.period}
      </p>
      <p>{study.scope}</p>
      <p className="text-base text-pine/80">{study.tags.join(', ')}</p>
      <p className="flex gap-5">
        {study.links.map(({ label, href }) => (
          <a key={href} className={LINK} href={href} target="_blank" rel="noreferrer">
            {label}
          </a>
        ))}
      </p>
    </div>
  )
}

export function Background() {
  return (
    <div className="grid gap-8">
      <section className="grid gap-3">
        <h2 className="font-display text-4xl/none">Experience</h2>
        <ul className="grid gap-1">
          {EXPERIENCE.map(({ year, title, place }) => (
            <li key={year} className="grid grid-cols-[4rem_1fr] tabular-nums">
              <span className="font-bold">{year}</span>
              <span>
                {title}, {place}
              </span>
            </li>
          ))}
        </ul>
      </section>
      <section className="grid gap-3">
        <h2 className="font-display text-4xl/none">Contact</h2>
        <p>{CONTACT.availabilityNote}.</p>
        <p className="flex flex-wrap gap-x-6 gap-y-2">
          <a className={LINK} href={`mailto:${CONTACT.email}`}>
            {CONTACT.email}
          </a>
          <a className={LINK} href={CONTACT.github} target="_blank" rel="noreferrer">
            {CONTACT.github.replace('https://', '')}
          </a>
        </p>
      </section>
    </div>
  )
}
