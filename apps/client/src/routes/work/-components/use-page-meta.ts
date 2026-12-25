import { useMountEffect } from '@/hooks/use-mount-effect'

const DESCRIPTION =
  'The career of Nameer Akhter, Lead Product Engineer at Taxida, drawn as a mountain cut open. Every month has the same height, and each layer shows what was built.'

export function usePageMeta() {
  useMountEffect(function describeThisPage() {
    const description = document.querySelector<HTMLMetaElement>(
      'meta[name="description"]',
    )
    const canonical = document.querySelector<HTMLLinkElement>(
      'link[rel="canonical"]',
    )
    if (!description || !canonical) return
    const before = { text: description.content, url: canonical.href }
    description.content = DESCRIPTION
    canonical.href = 'https://nameer.live/work'
    return () => {
      description.content = before.text
      canonical.href = before.url
    }
  })
}
