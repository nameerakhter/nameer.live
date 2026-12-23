import { CASE_STUDIES, type CaseStudy } from './portfolio-data'
import { Background, WorkDetails } from './work-text'

export function PlainPage() {
  return (
    <div className="min-h-dvh bg-floor p-edge font-sans text-lg font-medium text-pine antialiased">
      <main className="mx-auto grid max-w-5xl gap-14 bg-sheet px-5 py-10 sm:p-14 ">
        <header className="grid gap-5">
          <h1 className="font-display text-7xl/none text-ink sm:text-9xl/none">Nameer Akhter</h1>
          <p className="max-w-[24em] text-2xl/snug text-balance font-semibold sm:text-3xl/snug">Software engineer. I work on public services that 1 crore people use.</p>
        </header>
        {CASE_STUDIES.map((study) => (
          <section key={study.id} className="grid gap-5">
            <h2 className="font-display text-5xl/none">{study.title}</h2>
            <WorkDetails study={study} />
            <Screenshots study={study} />
          </section>
        ))}
        <Background />
      </main>
    </div>
  )
}

function Screenshots({ study }: { study: CaseStudy }) {
  return (
    <ul className="flex snap-x gap-4 overflow-x-auto pb-3" tabIndex={0} aria-label={`${study.title} screenshots`}>
      {study.images.map(({ path, label }) => (
        <li key={path} className="shrink-0 snap-start">
          <figure className="w-min bg-white p-2 pb-1.5 text-base">
            <img src={path} alt={label} loading="lazy" className="h-60 w-auto max-w-none sm:h-80" />
            <figcaption className="pt-1.5">{label}</figcaption>
          </figure>
        </li>
      ))}
    </ul>
  )
}
