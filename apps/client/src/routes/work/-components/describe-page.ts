const URL = 'https://nameer.live/work'
const TITLE = 'Work, Nameer Akhter'
const WORDS =
  'Nine projects by Nameer Akhter, inside a bioscope. See what each product is and what Nameer did, and run the live sites.'

const HEAD = [
  ['meta[name="description"]', 'content', WORDS],
  ['meta[property="og:title"]', 'content', TITLE],
  ['meta[property="og:description"]', 'content', WORDS],
  ['meta[property="og:url"]', 'content', URL],
  ['link[rel="canonical"]', 'href', URL],
] as const

export function describePage() {
  const undo = HEAD.map(([selector, name, value]) => {
    const tag = document.head.querySelector(selector)
    const before = tag?.getAttribute(name)
    tag?.setAttribute(name, value)
    return () => before && tag?.setAttribute(name, before)
  })
  return () => undo.forEach((restore) => restore())
}
