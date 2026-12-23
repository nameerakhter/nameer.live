import { CASE_STUDIES } from './portfolio-data'

export function SiteHeader() {
  return (
    <header className="fixed inset-x-0 top-0 z-10 flex items-baseline justify-between bg-linear-to-b from-ink/85 via-ink/50 to-transparent px-gutter pt-5 pb-10 text-shadow-well">
      <a href="#top" className="link py-1 decoration-transparent">
        Nameer Akhter
      </a>
      <nav aria-label="Main" className="flex gap-7">
        <button
          type="button"
          popoverTarget="work-index"
          className="link cursor-pointer py-1 decoration-transparent"
        >
          Work
        </button>
        <a href="#experience" className="link py-1 decoration-transparent">
          Experience
        </a>
        <a href="#contact" className="link py-1 decoration-transparent">
          Contact
        </a>
      </nav>
      <WorkIndex />
    </header>
  )
}

function WorkIndex() {
  return (
    <nav
      id="work-index"
      popover="auto"
      aria-label="Projects"
      className="fixed inset-y-0 right-0 left-auto h-dvh max-h-none w-full max-w-2xl overflow-y-auto bg-ink/95 px-gutter py-5 text-bone"
    >
      <button
        type="button"
        popoverTarget="work-index"
        popoverTargetAction="hide"
        className="link ml-auto block cursor-pointer py-1 decoration-transparent"
      >
        Close
      </button>
      <ol className="mt-[6svh]">
        {CASE_STUDIES.map((project) => (
          <li key={project.id}>
            <a
              href={`#${project.id}`}
              onClick={closeIndex}
              className="group flex items-baseline justify-between gap-6 py-3"
            >
              <span className="font-display text-title transition-colors group-hover:text-lamp">
                {project.title}
              </span>
              <span className="shrink-0 text-sand">{project.period}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}

function closeIndex() {
  document.getElementById('work-index')?.hidePopover()
}
