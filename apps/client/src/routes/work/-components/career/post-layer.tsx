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

const SPANS: Partial<Record<Post['id'], readonly string[]>> = {
  prodios: ['7', '5', '5', '7', '4', '4', '4'],
  roorkee: ['7', '5'],
}

export function PostLayer({
  post,
  mountain,
  top,
  bottom,
  onOpen,
}: PostLayerProps) {
  const { cut, width, phone } = mountain
  const finds = findsOf(post.id)
  const spans = SPANS[post.id]
  const inset = phone ? 16 : 48
  const edge = phone ? 18 : Math.max(56, (width - cut) * 0.07 + 28)
  const single = finds.length === 1

  return (
    <article
      id={`climb-${post.id}`}
      data-shot={post.id === 'prodios' ? 'doors' : undefined}
      aria-labelledby={`climb-${post.id}-title`}
      className={`climb-layer absolute flex ${single && !phone ? 'flex-row items-center gap-8' : 'flex-col justify-between gap-4'}`}
      style={{
        top,
        height: bottom - top,
        left: cut + inset,
        width: Math.min(1040, width - cut - inset - edge),
      }}
    >
      <PostHeading post={post} className={single ? 'flex-1' : ''} />
      {spans && (
        <ul className="grid flex-1 grid-cols-1 content-between items-end gap-x-7 gap-y-4 md:grid-cols-12 md:pt-6">
          {finds.map((find, i) => (
            <li
              key={find.id}
              className="md:col-[span_var(--span)]"
              style={{ '--span': spans[i] }}
            >
              <FindButton find={find} onOpen={onOpen} />
            </li>
          ))}
        </ul>
      )}
      {single && (
        <div className="md:w-[min(36%,17rem)]">
          <FindButton find={finds[0]} onOpen={onOpen} row={phone} />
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
      <h3
        id={`climb-${post.id}-title`}
        className="font-display text-[1.6rem]/[1.05] text-balance md:text-[2.1rem]/[1.05] xl:text-[2.6rem]/[1.05]"
      >
        {post.title}
      </h3>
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
        <p className="mt-2 max-w-[54ch] text-[15px]/snug md:text-lg/snug">
          {post.text}
        </p>
      )}
    </header>
  )
}
