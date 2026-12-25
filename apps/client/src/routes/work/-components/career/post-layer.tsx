import { type Post, findsOf } from './career-data'
import { FindButton, type OpenFind } from './find-button'
import type { Mountain } from './mountain'
import { endOf, period, startOf } from './time'

type PostLayerProps = {
  post: Post
  mountain: Mountain
  top: number
  bottom: number
  onOpen: OpenFind
}

export function PostLayer({
  post,
  mountain,
  top,
  bottom,
  onOpen,
}: PostLayerProps) {
  const { cut, width, phone, compact } = mountain
  const finds = findsOf(post.id)
  const inset = phone ? 16 : 48
  const edge = phone ? 18 : Math.max(56, (width - cut) * 0.07 + 28)
  const single = finds.length === 1

  return (
    <article
      id={`climb-${post.id}`}
      data-shot={post.id === 'prodios' ? 'doors' : undefined}
      aria-labelledby={`climb-${post.id}-title`}
      className={`climb-layer absolute flex ${single && compact ? 'climb-layer-tight' : ''} ${single && !compact ? 'flex-row items-center gap-8' : 'flex-col justify-between gap-4'}`}
      style={{
        top,
        height: bottom - top,
        left: cut + inset,
        width: Math.min(1040, width - cut - inset - edge),
      }}
    >
      <PostHeading post={post} className={single ? 'flex-1' : ''} />
      {!single && (
        <ul className={`climb-shelf ${finds.length > 2 ? 'climb-stairs' : ''}`}>
          {finds.map((find, i) => (
            <li key={find.id} style={{ '--at': i + 1 }}>
              <FindButton find={find} onOpen={onOpen} />
            </li>
          ))}
        </ul>
      )}
      {single && (
        <div className="lg:w-[min(36%,17rem)]">
          <FindButton find={finds[0]} onOpen={onOpen} row={compact} />
        </div>
      )}
    </article>
  )
}

type PostHeadingProps = {
  post: Post
  className?: string
}

export function PostHeading({ post, className = '' }: PostHeadingProps) {
  const months = post.end && endOf(post.end) - startOf(post.start)
  return (
    <header className={className}>
      <h2
        id={`climb-${post.id}-title`}
        className="font-display text-[1.6rem]/[1.05] text-balance lg:text-[2.1rem]/[1.05] xl:text-[2.6rem]/[1.05]"
      >
        {post.title}
      </h2>
      <p className="mt-1.5 text-base/snug md:mt-2 md:text-xl/snug">
        <strong className="font-semibold">{post.place}</strong>
        {post.town && `, ${post.town}`}
      </p>
      <p className="text-[15px]/snug font-medium md:text-lg/snug">
        {period(post.start, post.end)}
        {months && (
          <>
            , <span className="whitespace-nowrap">{months} months</span>
          </>
        )}
      </p>
      {post.text && (
        <p className="mt-2 max-w-[54ch] text-pretty text-[15px]/snug md:text-lg/snug">
          {post.text}
        </p>
      )}
    </header>
  )
}
