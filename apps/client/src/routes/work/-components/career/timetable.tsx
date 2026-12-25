import { Link } from '@tanstack/react-router'

import { LineMap } from './line-map'
import { projectHref } from './project-link'
import { railway } from './sound/railway'
import { Points } from './ticket'
import { type Section, NOW, SECTIONS, dateName, monthsLong } from './timeline'

type TimetableProps = {
  rides: boolean
}

export function Timetable({ rides }: TimetableProps) {
  return (
    <section
      aria-labelledby="career-title"
      className="timetable bg-paper-cream px-4 pt-24 pb-16 md:px-12 md:pt-32 md:pb-24"
    >
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <div>
            <h2
              id="career-title"
              className="font-display text-4xl/tight md:text-7xl/tight"
            >
              Timetable
            </h2>
            <p className="mt-2 max-w-[58ch] text-base/normal md:text-lg/normal">
              My career on one line, drawn to scale: one mark is one month. Both
              internships ran beside my degree, so they have their own track.
            </p>
          </div>
          {rides && (
            <Link
              to="/work"
              search={{ view: 'ride' }}
              onClick={() => railway.cue('bell')}
              className="ink-button"
            >
              Take the train
            </Link>
          )}
        </div>
        <nav
          aria-label="Career line, drawn to scale"
          className="mt-14 md:mt-20"
        >
          <LineMap view="timetable" names="split" years />
        </nav>
        <ol className="mt-10 border-b-[3px] border-ink md:mt-14">
          {[...SECTIONS].reverse().map((section) => (
            <Row key={section.job.id} section={section} />
          ))}
        </ol>
        <p className="mt-5 max-w-[70ch] text-[15px]/normal">
          Dates are known to the month. A line starts on the first day of its
          first month and ends on the last day of its last one. The map ends
          today, in {dateName(NOW)}. My own projects, Stray Reporter and ML
          Explainer, are not jobs, so they are not on this line.
        </p>
      </div>
    </section>
  )
}

type RowProps = {
  section: Section
}

function Row({ section }: RowProps) {
  const { job, from, to } = section
  const single = job.wagons.length === 1 ? job.wagons[0] : undefined
  return (
    <li
      id={job.id}
      className="timetable-row scroll-mt-24 border-t-[3px] border-ink py-5 md:py-6"
    >
      <p className="font-display text-xl/tight md:text-2xl/tight">
        {dateName(from)}
        <span className="block">{job.end ? dateName(to - 1) : 'Now'}</span>
        <span className="mt-1 block font-body text-[15px]">
          {monthsLong(section)}
        </span>
      </p>
      <div>
        <h3 className="font-display text-3xl/tight md:text-4xl/tight">
          {job.place}
        </h3>
        <p className="mt-1 font-semibold">{job.role}</p>
        {job.city && <p>{job.city.name}</p>}
      </div>
      <div className="text-base/normal">
        <p>{job.summary}</p>
        <Points points={job.points} />
        {single?.project && (
          <a
            href={projectHref(single.project)}
            className="ink-link mt-3 inline-block py-1 font-semibold"
          >
            Open the project
          </a>
        )}
        {!single && (
          <dl className="mt-4 grid gap-x-8 gap-y-4 xl:grid-cols-2">
            {job.wagons.map((wagon) => (
              <div key={wagon.id} id={wagon.id} className="scroll-mt-24">
                <dt className="font-display text-xl/tight">
                  {wagon.project ? (
                    <a href={projectHref(wagon.project)} className="ink-link">
                      {wagon.name}
                    </a>
                  ) : (
                    wagon.name
                  )}
                </dt>
                <dd className="mt-1 text-[15px]/normal">{wagon.text}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
      <img
        src={`/story/stop-${job.id}.webp`}
        alt=""
        width={640}
        height={400}
        loading="lazy"
        className="aspect-5/2 w-full border-[2.5px] border-ink object-cover md:max-lg:hidden lg:aspect-4/3"
      />
    </li>
  )
}
