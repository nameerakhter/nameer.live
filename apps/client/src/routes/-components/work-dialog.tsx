import { CASE_STUDIES } from './portfolio-data'
import type { Spot } from './sheets'
import { TextButton } from './text-button'
import { Background, WorkDetails } from './work-text'

type ComponentProps = {
  ref: React.RefObject<HTMLDialogElement | null>
  onGo: (spot: Spot) => void
}

export function WorkDialog({ ref, onGo }: ComponentProps) {
  const closeOnBackdrop = (event: React.MouseEvent) => {
    if (event.target === ref.current) ref.current?.close()
  }

  return (
    <dialog
      ref={ref}
      aria-label="All work"
      className="my-0 mr-0 ml-auto h-dvh max-h-none w-full max-w-3xl overflow-auto overscroll-contain bg-paper text-pine backdrop:bg-soot/70"
      onClick={closeOnBackdrop}
    >
      <div className="px-edge pt-1.5 pb-12 sm:pt-3">
        <div className="flex justify-end">
          <TextButton onClick={() => ref.current?.close()}>Close</TextButton>
        </div>
        <ol className="mb-10 divide-y divide-pine/25">
          {CASE_STUDIES.map((study) => (
            <li key={study.id} className="grid gap-2 py-5">
              <h2>
                <TextButton className="text-left font-display text-4xl/none font-normal whitespace-normal" onClick={() => onGo({ open: study.id })}>
                  {study.title}
                </TextButton>
              </h2>
              <WorkDetails study={study} />
            </li>
          ))}
        </ol>
        <Background />
      </div>
    </dialog>
  )
}
