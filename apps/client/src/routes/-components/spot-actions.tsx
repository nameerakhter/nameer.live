
import { CASE_STUDIES, CONTACT, type CaseStudy } from './portfolio-data'
import { findStudy, sheetsOf, spotAfter, spotBefore, type Spot } from './sheets'
import { SolidButton, SolidLink, TextButton, TextLink } from './text-button'

import { cn } from '@/lib/utils'

const CRORE = 10_000_000
const ROW = 'pointer-events-none flex flex-wrap items-center justify-between gap-x-5 gap-y-2 sm:justify-end sm:gap-x-7'

type GoProps = {
  onGo: (spot: Spot) => void
}

export function Tally({ count }: { count: number }) {
  return (
    <div className="flex items-end gap-2 leading-tight tabular-nums sm:block sm:text-xl/tight">
      <p>
        <strong className="font-display text-4xl/none font-normal sm:text-5xl/none">{formatCount(count)}</strong> stamped by you
      </p>
      <p className="max-sm:hidden">{formatCount(CRORE - count)} to go</p>
    </div>
  )
}

type HomeActionsProps = {
  onFresh: () => void
  onSave: () => void
  onAutomate: () => void
}

export function HomeActions({ onFresh, onSave, onAutomate }: HomeActionsProps) {
  return (
    <div className={cn(ROW, 'flex-nowrap max-sm:w-full max-sm:gap-x-2.5 max-sm:text-sm')}>
      <TextButton onClick={onFresh}>Fresh sheet</TextButton>
      <TextButton onClick={onSave}>Keep this sheet</TextButton>
      <SolidButton onClick={onAutomate}>Let software do it</SolidButton>
    </div>
  )
}

type ProjectActionsProps = GoProps & {
  study: CaseStudy
  spot: Spot
}

export function ProjectActions({ study, spot, onGo }: ProjectActionsProps) {
  const { sheet = 1 } = spot
  const total = sheetsOf(study).length
  const after = spotAfter(spot)
  const next = findStudy(after.open)
  return (
    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
      <div className="pointer-events-none flex gap-4 sm:gap-7">
        {study.links.map(({ label, href }) => (
          <SolidLink key={href} href={href} target="_blank" rel="noreferrer">
            {label === study.title ? 'Open the site' : `Open ${label}`}
          </SolidLink>
        ))}
      </div>
      <div className={cn(ROW, 'gap-x-4')}>
        <TextButton aria-label="Back to the desk" onClick={() => onGo({})}>
          <span className="sm:hidden">Desk</span>
          <span className="max-sm:hidden">Back to the desk</span>
        </TextButton>
        <span className="tabular-nums">
          <span className="max-sm:sr-only">Sheet </span>
          {sheet} of {total}
        </span>
        {sheet > 1 && <TextButton onClick={() => onGo(spotBefore(spot))}>Previous</TextButton>}
        <TextButton className="font-bold" onClick={() => onGo(after)}>
          {sheet < total ? 'Next sheet' : `Next: ${next?.tabLabel ?? 'Experience'}`}
        </TextButton>
      </div>
    </div>
  )
}

export function ExperienceActions({ onGo }: GoProps) {
  return (
    <div className={ROW}>
      <TextButton onClick={() => onGo({})}>Back to the desk</TextButton>
      <SolidButton onClick={() => onGo({ open: 'contact' })}>Contact</SolidButton>
    </div>
  )
}

export function ContactActions({ onGo }: GoProps) {
  return (
    <div className={ROW}>
      <TextButton onClick={() => onGo({})}>Back to the desk</TextButton>
      <TextLink href={CONTACT.github} target="_blank" rel="noreferrer">
        GitHub
      </TextLink>
      <SolidLink href={`mailto:${CONTACT.email}`}>Write an email</SolidLink>
    </div>
  )
}

type CroreNoteProps = GoProps & {
  countRef: React.Ref<HTMLParagraphElement>
  done: boolean
}

export function CroreNote({ countRef, done, onGo }: CroreNoteProps) {
  return (
    <div className={cn('grid w-fit items-end gap-x-10 gap-y-3.5 rounded-lg bg-paper p-5 text-pine shadow-2xl sm:px-7 sm:py-6', done && 'w-full lg:grid-cols-[auto_1fr_auto]')}>
      <p ref={countRef} className="font-display text-5xl/none text-ink tabular-nums sm:text-7xl/none" />
      {done && (
        <>
          <p className="max-w-[34em] leading-snug">
            At one stamp a second, day and night, that is more than 115 days of work. Apuni Sarkar serves 1Cr+ people. I work on its backend.
          </p>
          <div className="flex items-center justify-between gap-6">
            <SolidButton onClick={() => onGo({ open: CASE_STUDIES[0].id })}>See Apuni Sarkar</SolidButton>
            <TextButton onClick={() => onGo({})}>Back to the desk</TextButton>
          </div>
        </>
      )}
    </div>
  )
}

export function formatCount(value: number) {
  return new Intl.NumberFormat('en-IN').format(value)
}
