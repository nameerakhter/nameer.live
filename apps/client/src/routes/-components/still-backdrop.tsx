type ComponentProps = { name: string }

export function StillBackdrop({ name }: ComponentProps) {
  return (
    <div aria-hidden className="absolute inset-0 -z-10">
      <img
        src={`/world/still-${name}.webp`}
        alt=""
        loading="lazy"
        className="sticky top-0 h-lvh w-full object-cover"
      />
    </div>
  )
}
