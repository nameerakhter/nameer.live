import { BeatBlock } from './beat-block'
import { ImageStrip } from './image-strip'
import { type Beat, MOMENTS } from './moments'
import type { CaseStudy } from './portfolio-data'
import { StillBackdrop } from './still-backdrop'

type ComponentProps = { project: CaseStudy; still: boolean }

export function ProjectChapter({ project, still }: ComponentProps) {
  const [first, ...rest] = MOMENTS[project.id]

  return (
    <section
      id={project.id}
      data-chapter
      aria-labelledby={`${project.id}-title`}
      className="relative isolate"
    >
      {still && <StillBackdrop name={project.id} />}
      <div data-moment>
        <BeatBlock place={first.place} side={first.side}>
          <div>
            <h2 id={`${project.id}-title`} className="text-lead text-lamp">
              {project.title}
            </h2>
            <BeatLine beat={first} />
          </div>
        </BeatBlock>
        {rest.map((beat) => (
          <BeatBlock key={beat.line} place={beat.place} side={beat.side}>
            <BeatLine beat={beat} />
          </BeatBlock>
        ))}
      </div>
      <ProjectRecord project={project} />
    </section>
  )
}

function BeatLine({ beat }: { beat: Beat }) {
  if (!beat.readout) {
    return (
      <p className="mt-3 max-w-[16ch] font-display text-line text-balance">
        {beat.line}
      </p>
    )
  }
  return (
    <p className="mt-3">
      <span
        data-readout={beat.readout.name}
        className="block font-display text-figure text-glow lining-nums"
      >
        {beat.readout.value}
      </span>
      <span className="mt-4 block max-w-[34ch] text-lead">{beat.line}</span>
    </p>
  )
}

function ProjectRecord({ project }: { project: CaseStudy }) {
  return (
    <div>
      <div className="h-[24svh] bg-linear-to-b from-transparent to-ink/90" />
      <div className="bg-ink/90 py-[8svh]">
        <div className="grid gap-x-16 gap-y-10 px-gutter lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <p className="max-w-[44ch] text-title text-pretty">{project.scope}</p>
          <div className="flex flex-col gap-4 lg:pt-2">
            <p>
              {project.role}, {project.period}
            </p>
            <p className="text-sand">{project.tags.join(', ')}</p>
            <p className="flex flex-wrap gap-x-8 gap-y-2 text-lead text-lamp">
              {project.links.map((link) => (
                <a key={link.href} href={link.href} className="link">
                  {link.label}
                </a>
              ))}
            </p>
          </div>
        </div>
        <ImageStrip
          images={project.images}
          label={`${project.title} screens`}
          className="mt-[7svh]"
        />
      </div>
      <div className="h-[24svh] bg-linear-to-t from-transparent to-ink/90" />
    </div>
  )
}
