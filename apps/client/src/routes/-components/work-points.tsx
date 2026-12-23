import type { WorkPoint } from './portfolio-data'

type WorkPointsProps = {
  points: readonly WorkPoint[]
}

export function WorkPoints({ points }: WorkPointsProps) {
  return (
    <ul className="mt-4 mb-3 space-y-3.5 md:my-7 md:space-y-6">
      {points.map((point) => (
        <li key={point.title}>
          <h3 className="font-display text-xl/tight md:text-3xl/tight">
            {point.title}
          </h3>
          <p className="mt-1 max-w-[46ch] text-base/snug md:text-xl/normal">
            {point.text}
          </p>
        </li>
      ))}
    </ul>
  )
}
