import { CONTACT } from './portfolio-data'
import PrintSection from './print-section'
import SewnLink from './sewn-link'

export default function ContactSection() {
  return (
    <PrintSection id="contact" label="Contact">
      <div className="grid gap-5 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <h2 className="sr-only flat:not-sr-only flat:font-poster flat:text-poster">
            Hello
          </h2>
          <a
            href={`mailto:${CONTACT.email}`}
            className="font-poster text-lead underline decoration-2 underline-offset-[0.14em] hover:decoration-4"
          >
            {CONTACT.email}
          </a>
          <p className="mt-2">{CONTACT.availabilityNote}</p>
        </div>
        <ul className="flex flex-wrap gap-2">
          <li>
            <SewnLink href={CONTACT.github}>GitHub</SewnLink>
          </li>
          <li>
            <SewnLink href={CONTACT.mlExplainer}>ML Explainer</SewnLink>
          </li>
        </ul>
      </div>
    </PrintSection>
  )
}
