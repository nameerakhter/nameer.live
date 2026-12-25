import { CONTACT } from './portfolio-data'

export function StarLink() {
  return (
    <a
      href={CONTACT.repository}
      target="_blank"
      rel="noreferrer"
      aria-label="Star this site on GitHub"
      title="Star this site on GitHub"
      className="inline-flex min-h-11 items-center gap-1.5 underline-offset-4 hover:underline max-sm:hidden!"
    >
      <Star className="size-6" />
      Star
    </a>
  )
}

export function StarButton() {
  return (
    <a
      href={CONTACT.repository}
      target="_blank"
      rel="noreferrer"
      className="inline-flex min-h-11 items-center gap-2 border-[2.5px] border-ink bg-paper-lamp py-1 pr-4 pl-2.5 font-semibold hover:bg-paper-wheat"
    >
      <Star className="size-6" />
      Star this site on GitHub
    </a>
  )
}

type StarProps = {
  className: string
}

function Star({ className }: StarProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinejoin="round"
    >
      <path
        d="M16.3 3.6c1.1 2.8 2.3 5.5 3.7 8.2 2.9.2 5.9.7 8.8 1.2-2 2.2-4.2 4.2-6.5 6.1.5 3 1.2 6 1.6 9-2.7-1.3-5.2-2.9-7.8-4.4-2.6 1.5-5.1 3.2-7.9 4.3.4-3 1.2-5.9 1.8-8.9-2.3-1.9-4.6-3.9-6.6-6.2 2.9-.5 5.9-.8 8.8-1.1 1.5-2.7 2.8-5.4 4.1-8.2Z"
        className="fill-paper-cream"
      />
    </svg>
  )
}
