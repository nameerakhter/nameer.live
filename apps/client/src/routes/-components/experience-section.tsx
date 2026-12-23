import { EXPERIENCE } from './portfolio-data'
import PrintSection from './print-section'

export default function ExperienceSection() {
  return (
    <PrintSection id="experience" label="Experience" wideBeats={1}>
      <h2 className="font-poster text-title">Experience</h2>
      <ol className="mt-4 md:mt-8">
        {EXPERIENCE.map((item) => (
          <li
            key={item.year}
            className="grid grid-cols-[3.2em_1fr] items-baseline gap-x-4 py-2 md:grid-cols-[1fr_2fr_1.4fr] md:py-3"
          >
            <span className="font-poster text-row">{item.year}</span>
            <span className="font-poster text-row">{item.title}</span>
            <span className="max-md:col-start-2 md:text-right md:font-poster md:text-title">
              {item.place}
            </span>
          </li>
        ))}
      </ol>
    </PrintSection>
  )
}
