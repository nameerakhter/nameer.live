import { useState } from 'react'

import { CASE_STUDIES, SIDE_PROJECT } from './portfolio-data'

type SiteHeaderProps = {
  onPause: (paused: boolean) => void
}

export default function SiteHeader({ onPause }: SiteHeaderProps) {
  const [paused, setPaused] = useState(false)

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex h-[72px] items-center justify-between px-gutter max-md:h-[68px] *:pointer-events-auto">
        <a href="#top" className="floor-button">
          Nameer Akhter
        </a>
        <nav aria-label="Site" className="flex gap-1.5">
          <button type="button" popoverTarget="work" className="floor-button">
            All work
          </button>
          <a href="#contact" data-cheer className="floor-button">
            Contact
          </a>
        </nav>
      </header>
      <div
        id="work"
        popover="auto"
        className="fixed inset-0 m-0 size-full max-h-none max-w-none overflow-auto bg-paint px-gutter pt-[84px] pb-10 text-ink"
        onClick={(e) => {
          if (e.target instanceof Element && e.target.closest('a')) {
            e.currentTarget.hidePopover()
          }
        }}
      >
        <div className="absolute inset-x-0 top-0 flex h-[72px] items-center justify-end gap-1.5 px-gutter max-md:h-[68px]">
          <button
            type="button"
            aria-pressed={paused}
            className="floor-button"
            onClick={() => {
              setPaused(!paused)
              onPause(!paused)
            }}
          >
            {paused ? 'Let the crowd move' : 'Pause the crowd'}
          </button>
          <button
            type="button"
            popoverTarget="work"
            popoverTargetAction="hide"
            className="floor-button"
          >
            Close
          </button>
        </div>
        <ul>
          {CASE_STUDIES.map((study) => (
            <li
              key={study.id}
              className="flex items-baseline justify-between gap-x-5 max-md:flex-col max-md:py-1.5"
            >
              <a href={`#${study.id}`} className="index-link">
                {study.title}
              </a>
              <span className="font-medium md:text-right">
                {study.tags.slice(0, 4).join(', ')}
              </span>
            </li>
          ))}
          <li className="max-md:py-1.5">
            <a href={SIDE_PROJECT.href} className="index-link">
              {SIDE_PROJECT.label}
            </a>
          </li>
        </ul>
      </div>
    </>
  )
}
