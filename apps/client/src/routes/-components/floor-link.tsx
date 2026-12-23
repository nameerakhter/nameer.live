type FloorLinkProps = React.PropsWithChildren<{
  href: string
}>

export default function FloorLink({ href, children }: FloorLinkProps) {
  return (
    <a
      href={href}
      data-cheer
      target="_blank"
      rel="noreferrer"
      className="floor-button"
    >
      {children}
    </a>
  )
}
