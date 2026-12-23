import { useState } from 'react'

import FloorSection from './floor-section'
import type { CaseStudy } from './portfolio-data'
import ProjectCopy from './project-copy'
import ScreenMat from './screen-mat'

const QUESTIONS = [
  {
    question: 'Who is eligible?',
    answer:
      'Only candidates who have passed a Bachelor’s Degree in Architecture or equivalent, or final year Architecture students, are eligible to appear for PGETA 2026.',
  },
  {
    question: 'How many attempts?',
    answer:
      'You can appear for a maximum of 3 attempts in PGETA 2026. The best score out of these attempts will be considered for the final results.',
  },
] as const

type AiAssistantProps = {
  study: CaseStudy
  onAsk: (question: number) => void
}

export default function AiAssistant({ study, onAsk }: AiAssistantProps) {
  const [asked, setAsked] = useState<number | null>(null)

  return (
    <FloorSection
      id={study.id}
      floor="bg-floor-sky text-ink"
      className="grid items-start gap-x-[6vw] gap-y-16 md:grid-cols-2"
    >
      <div className="grid gap-14">
        <ProjectCopy
          study={study}
          lead="Ask. The people who know step forward."
          className="project-paint"
        />
        <ScreenMat
          title={study.title}
          images={study.images}
          frame="aspect-[1.8/1]"
        />
      </div>
      <div className="grid gap-6 md:pt-4">
        <div data-solid className="grid gap-4">
          <div className="flex flex-wrap gap-2.5">
            {QUESTIONS.map(({ question }, index) => (
              <button
                key={question}
                type="button"
                aria-pressed={asked === index}
                className="floor-button"
                onClick={() => {
                  setAsked(index)
                  onAsk(index)
                }}
              >
                {question}
              </button>
            ))}
          </div>
          <p
            aria-live="polite"
            className="min-h-[5lh] max-w-[34ch] text-xl/snug  font-semibold text-pretty md:min-h-[4lh] md:text-2xl"
          >
            {asked === null
              ? 'Pick a question from the PGETA assistant.'
              : QUESTIONS[asked].answer}
          </p>
        </div>
        <div
          data-crowd="shelf"
          aria-hidden
          className="h-12 border-b-4 border-paint crowd-off:hidden"
        />
        <div
          data-crowd="field"
          aria-hidden
          className="mt-6 h-[320px] crowd-off:hidden md:h-[540px]"
        />
      </div>
    </FloorSection>
  )
}
