import { CONTACT, EXPERIENCE } from './portfolio-data'
import { findStudy, sheetsOf, type Spot } from './sheets'

type ComponentProps = {
  spot: Spot
}

export function SheetReader({ spot }: ComponentProps) {
  return (
    <div className="sr-only" aria-live="polite">
      <SheetText spot={spot} />
    </div>
  )
}

function SheetText({ spot: { open, sheet = 1 } }: ComponentProps) {
  const study = findStudy(open)
  if (study) {
    const sheets = sheetsOf(study)
    return (
      <>
        <h2>
          {study.title}, sheet {sheet} of {sheets.length}
        </h2>
        {sheet === 1 && (
          <p>
            {study.role}, {study.period}. {study.scope} {study.tags.join(', ')}.
          </p>
        )}
        <p>Screenshots: {sheets[sheet - 1].map(({ label }) => label).join('. ')}.</p>
      </>
    )
  }
  if (open === 'experience') {
    return (
      <>
        <h2>Experience</h2>
        <ul>
          {EXPERIENCE.map(({ year, title, place }) => (
            <li key={year}>
              {year}, {title}, {place}
            </li>
          ))}
        </ul>
      </>
    )
  }
  if (open === 'contact') {
    return (
      <>
        <h2>Contact</h2>
        <p>
          {CONTACT.email}. {CONTACT.availabilityNote}.
        </p>
      </>
    )
  }
  if (open === 'crore') return <p>Software stamps one crore sheets.</p>
  return (
    <p>
      I work on public services that 1 crore people use. Every project on this desk is a rubber stamp. Press Space to stamp the paper. The All work button lists the projects as text.
    </p>
  )
}
