import FloorSection from './floor-section'
import { EXPERIENCE } from './portfolio-data'

export default function Experience() {
  return (
    <FloorSection id="experience" floor="bg-floor-road text-paint">
      <h2 data-solid className="text-title font-extrabold font-stretch-88%">
        The road here
      </h2>
      <ol className="mt-12 grid gap-10 md:mt-16 md:gap-12">
        {EXPERIENCE.map((item) => (
          <li key={item.place + item.title}>
            <div
              data-solid
              className="flex flex-wrap items-baseline gap-x-6 gap-y-1"
            >
              <span className="text-lead font-semibold tabular-nums">
                {item.year}
              </span>
              <span className="text-lead font-semibold">{item.place}</span>
              <span className="md:ml-auto">{item.title}</span>
            </div>
            <div
              data-crowd="road"
              aria-hidden
              className="zebra -mx-gutter mt-3 h-16 md:mt-4 md:h-24"
            />
          </li>
        ))}
      </ol>
    </FloorSection>
  )
}
