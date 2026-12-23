import type { CaseImage, CaseStudy } from './portfolio-data'
import PrintSection from './print-section'
import SewnLink from './sewn-link'

type ProjectSectionProps = {
  study: CaseStudy
  isFlat: boolean
}

export default function ProjectSection({ study, isFlat }: ProjectSectionProps) {
  return (
    <PrintSection
      id={study.id}
      label={study.title}
      wideBeats={study.spreads.wide.length}
      tallBeats={study.spreads.tall.length}
    >
      <div className="grid gap-2 md:grid-cols-[1fr_1.35fr_auto] md:items-end md:gap-10 short:w-[36vw] short:grid-cols-1 short:gap-2 flat:w-auto flat:grid-cols-1">
        <div>
          <h2 className="font-poster text-title flat:text-poster">
            {study.title}
          </h2>
          <p>
            {study.role}, {study.period}
          </p>
        </div>
        <div>
          <p className="max-w-[34em]">{study.scope}</p>
          <p className="mt-1 opacity-75 max-md:hidden short:hidden flat:block">
            {study.tags.join(', ')}
          </p>
        </div>
        <ul className="flex flex-wrap gap-2 md:flex-col md:items-end short:flex-row flat:flex-row">
          {study.links.map((link) => (
            <li key={link.href}>
              <SewnLink href={link.href}>{link.label}</SewnLink>
            </li>
          ))}
        </ul>
      </div>
      {isFlat ? <FlatImages study={study} /> : <ImageLabels study={study} />}
    </PrintSection>
  )
}

type StudyImagesProps = {
  study: CaseStudy
}

function FlatImages({ study }: StudyImagesProps) {
  return (
    <ul className="mt-10 flex flex-wrap items-start gap-6">
      {study.images.map((image) => (
        <li key={image.path} style={justify(image)}>
          <img
            src={image.path}
            alt={image.label}
            width={image.width}
            height={image.height}
            loading="lazy"
            className="h-auto w-full"
          />
        </li>
      ))}
    </ul>
  )
}

function justify({ width, height }: CaseImage) {
  const ratio = width / height
  return { flex: `${ratio} 1 ${ratio * 11}rem` }
}

function ImageLabels({ study }: StudyImagesProps) {
  return (
    <ul className="sr-only">
      {study.images.map((image) => (
        <li key={image.path}>{image.label}</li>
      ))}
    </ul>
  )
}
