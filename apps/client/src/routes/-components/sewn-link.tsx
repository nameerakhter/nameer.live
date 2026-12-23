type SewnLinkProps = React.PropsWithChildren<{
  href: string
}>

export default function SewnLink({ href, children }: SewnLinkProps) {
  const isExternal = href.startsWith('http')

  return (
    <a
      href={href}
      className="sewn"
      target={isExternal ? '_blank' : undefined}
      rel={isExternal ? 'noreferrer' : undefined}
    >
      {children}
    </a>
  )
}
