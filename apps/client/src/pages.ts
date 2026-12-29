export type Page = {
  url: string
  title: string
  description: string
  social: { text: string; image: string }
  pictures: readonly { href: string; media: string }[]
}

const SITE = 'https://nameer.live'

const STORY: Page = {
  url: `${SITE}/`,
  title: 'Nameer Akhter, Lead Product Engineer at Taxida',
  description:
    'Nameer Akhter is Lead Product Engineer at Taxida. An illustrated walk through eight projects: taxi booking alerts, government services, chat assistants, published research, a health training portal, the 2027 Kumbh and a stray animal app.',
  social: {
    text: 'Follow one letter down from the hills, through eight things I have built.',
    image: `${SITE}/story/social.jpg`,
  },
  pictures: [
    { href: '/story/cover.webp', media: '(min-aspect-ratio: 1/1)' },
    { href: '/story/cover-tall.webp', media: '(max-aspect-ratio: 1/1)' },
  ],
}

const WORK: Page = {
  url: `${SITE}/work`,
  title: 'The work of Nameer Akhter: projects and career',
  description:
    'Eleven products Nameer Akhter built or worked on, opened as letters you can run or read, and a career from 2020 to now drawn as a mountain cut open.',
  social: {
    text: 'Eleven products you can open, and my career drawn as a mountain.',
    image: `${SITE}/work/social.jpg`,
  },
  pictures: [
    {
      href: '/work/post/scene.webp',
      media: '(min-width: 641px) and (min-aspect-ratio: 11/10)',
    },
    { href: '/work/post/scene-tall.webp', media: '(max-width: 640px)' },
  ],
}

export const PAGES = { story: STORY, work: WORK }

export const pageAt = (path: string) =>
  path.startsWith('/work') ? WORK : STORY

export const headOf = ({
  url,
  title,
  description,
  social,
  pictures,
}: Page) => `<title>${title}</title>
    <meta name="description" content="${description}" />
    <link rel="canonical" href="${url}" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${url}" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${social.text}" />
    <meta property="og:image" content="${social.image}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${title}" />
    <meta name="twitter:description" content="${social.text}" />
    <meta name="twitter:image" content="${social.image}" />
    ${pictures
      .map(
        ({ href, media }) =>
          `<link rel="preload" as="image" href="${href}" media="${media}" />`,
      )
      .join('\n    ')}`

export function describePage({ url, title, description }: Page) {
  document.title = title
  document
    .querySelector('meta[name="description"]')
    ?.setAttribute('content', description)
  document.querySelector('link[rel="canonical"]')?.setAttribute('href', url)
}
