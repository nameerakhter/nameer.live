import PrintSection from './print-section'

export default function HeroSection() {
  return (
    <PrintSection id="hero" label="Introduction">
      <h1 className="sr-only flat:not-sr-only flat:font-poster flat:text-poster">
        Nameer Akhter
      </h1>
      <p className="max-w-[26em] font-poster text-lead">
        Software engineer. I build public services, payment rails and AI agents
        that hold when everyone turns up.
      </p>
    </PrintSection>
  )
}
