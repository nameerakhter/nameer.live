import FloorSection from './floor-section'
import { CONTACT, SIDE_PROJECT } from './portfolio-data'

type ContactProps = {
  word: string
}

export default function Contact({ word }: ContactProps) {
  return (
    <FloorSection
      id="contact"
      floor="bg-floor-dusk text-paint"
      className="flex min-h-[calc(100svh-72px)] flex-col gap-10 pt-0 pb-10 md:gap-14 md:pb-10"
    >
      <h2 data-crowd="end" className="relative min-h-[360px] flex-1">
        <span className="crowd-text">{word ? `Hi ${word}` : 'Say hi'}</span>
      </h2>
      <div className="flex justify-between gap-7 max-md:flex-col md:items-end">
        <a
          data-solid
          data-cheer
          href={`mailto:${CONTACT.email}`}
          className="w-fit text-mail font-bold underline decoration-[0.07em] underline-offset-[0.16em]"
        >
          {CONTACT.email}
        </a>
        <div data-solid className="grid gap-1">
          <p className="max-w-[40ch] text-pretty">
            {CONTACT.availabilityNote}.
          </p>
          <p className="flex gap-4 font-semibold">
            <a className="underline underline-offset-4" href={CONTACT.github}>
              GitHub
            </a>
            <a
              className="underline underline-offset-4"
              href={SIDE_PROJECT.href}
            >
              {SIDE_PROJECT.label}
            </a>
          </p>
        </div>
      </div>
    </FloorSection>
  )
}
