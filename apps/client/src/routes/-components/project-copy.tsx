import FloorLink from './floor-link'
import type { CaseStudy } from './portfolio-data'

import { cn, type WithBasicProps } from '@/lib/utils'

type ProjectCopyProps = WithBasicProps<
  React.PropsWithChildren<{
    study: CaseStudy
    lead: string
  }>
>

export default function ProjectCopy({
  study,
  lead,
  className,
  style,
  children,
}: ProjectCopyProps) {
  return (
    <div
      data-solid
      className={cn('grid content-start justify-items-start gap-5', className)}
      style={style}
    >
      <h2 className="text-title font-extrabold text-balance font-stretch-88%">
        {study.title}
      </h2>
      <p className="max-w-[22ch] text-lead font-semibold text-pretty">{lead}</p>
      <p className="max-w-[44ch] text-pretty">{study.scope}</p>
      <p className="max-w-[44ch] font-semibold text-pretty">
        {study.role}, {study.period}. {study.tags.join(', ')}.
      </p>
      <div className="flex flex-wrap gap-2.5">
        {study.links.map((link) => (
          <FloorLink key={link.href} href={link.href}>
            {link.label}
          </FloorLink>
        ))}
        {children}
      </div>
    </div>
  )
}
