import type { Job, Wagon } from './career-data'
import { projectHref } from './project-link'
import { type Section, dateName, monthsLong } from './timeline'

const LINK = 'ink-link inline-block py-1 font-semibold'

type JobTicketProps = {
  section: Section
}

export function JobTicket({ section }: JobTicketProps) {
  const { job } = section
  return (
    <div className="ticket">
      <span aria-hidden className={`ticket-paper ink-box ${job.paper}`} />
      <div className="ticket-head">
        <Journey section={section} />
        <h3 className="font-display text-3xl/tight md:text-[2.6rem]/tight">
          {job.place}
        </h3>
        <p className="font-semibold">
          {job.role}
          {job.city && `, ${job.city.name}`}
        </p>
      </div>
      <div className="ticket-body">
        <p className="mt-2 text-[15px]/snug md:mt-3 md:text-base/normal">
          {job.summary}
        </p>
        <Points points={job.points} />
      </div>
      <JobLinks job={job} />
    </div>
  )
}

type WagonTicketProps = {
  section: Section
  wagon: Wagon
}

export function WagonTicket({ section, wagon }: WagonTicketProps) {
  const { job } = section
  const place = job.wagons.indexOf(wagon) + 1
  return (
    <div className="ticket tag">
      <span aria-hidden className={`tag-paper ${job.paper}`} />
      <div className="ticket-head">
        <p className="ticket-stub">
          <span>{job.place}</span>
          <span>
            Wagon {place} of {job.wagons.length}
          </span>
        </p>
        <h3 className="font-display text-3xl/tight md:text-[2.6rem]/tight">
          {wagon.name}
        </h3>
      </div>
      <p className="ticket-body mt-2 text-[15px]/snug md:text-lg/normal">
        {wagon.text}
      </p>
      {wagon.project && (
        <p className="ticket-link mt-3">
          <ProjectLink id={wagon.project} />
        </p>
      )}
    </div>
  )
}

type PointsProps = {
  points: readonly string[]
}

export function Points({ points }: PointsProps) {
  if (!points.length) return null
  return (
    <ul className="mt-2 list-['–__'] space-y-1.5 pl-4 text-[15px]/snug md:mt-3 md:text-base/snug">
      {points.map((point) => (
        <li key={point}>{point}</li>
      ))}
    </ul>
  )
}

type JobLinksProps = {
  job: Job
}

export function JobLinks({ job }: JobLinksProps) {
  const project = job.wagons.length === 1 ? job.wagons[0].project : undefined
  if (!project && !job.links) return null
  return (
    <p className="ticket-link mt-3 flex flex-wrap gap-x-5">
      {project && <ProjectLink id={project} />}
      {job.links?.map(({ name, href }) => (
        <a
          key={href}
          href={href}
          target="_blank"
          rel="noreferrer"
          className={LINK}
        >
          {name}
        </a>
      ))}
    </p>
  )
}

type ProjectLinkProps = {
  id: string
}

function ProjectLink({ id }: ProjectLinkProps) {
  return (
    <a href={projectHref(id)} className={LINK}>
      Open the project
    </a>
  )
}

type JourneyProps = {
  section: Section
}

function Journey({ section }: JourneyProps) {
  const { job, from, to } = section
  return (
    <p className="ticket-stub">
      <span>
        {dateName(from)} to {job.end ? dateName(to - 1) : 'now'}
      </span>
      <span>{monthsLong(section)}</span>
    </p>
  )
}
