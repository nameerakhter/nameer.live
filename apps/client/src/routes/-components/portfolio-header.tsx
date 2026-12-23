import { useRef } from 'react'

import { CASE_STUDIES } from './portfolio-data'
import SewnLink from './sewn-link'

export default function PortfolioHeader() {
  const indexRef = useRef<HTMLElement>(null)
  const closeIndex = () => indexRef.current?.hidePopover()

  return (
    <header className="fixed inset-x-0 top-0 z-20 flex items-start justify-between p-4 md:px-8 md:py-6">
      <SewnLink href="#hero">Nameer Akhter</SewnLink>
      <div className="flex gap-2">
        <button type="button" className="sewn" popoverTarget="work-index">
          Work
        </button>
        <SewnLink href="#contact">Contact</SewnLink>
      </div>
      <nav
        ref={indexRef}
        id="work-index"
        popover="auto"
        aria-label="Work index"
        className="work-index"
      >
        <button type="button" className="sewn-inverse" onClick={closeIndex}>
          Close
        </button>
        <ul className="mt-6">
          {CASE_STUDIES.map((study) => (
            <li key={study.id}>
              <a
                href={`#${study.id}`}
                className="work-index-link"
                onClick={closeIndex}
              >
                {study.title}
              </a>
            </li>
          ))}
          <li>
            <a
              href="#experience"
              className="work-index-link"
              onClick={closeIndex}
            >
              Experience
            </a>
          </li>
        </ul>
      </nav>
    </header>
  )
}
