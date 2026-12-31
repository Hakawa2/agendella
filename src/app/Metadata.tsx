import { sitePath } from '@/app/paths'
import { useEffect } from 'react'
import type { Site } from '@/public/api'
export function Metadata({ site }: { site?: Site }) {
  useEffect(() => {
    if (!site) return
    const place = site.city ? ' em ' + site.city : ''
    const title =
      site.title || site.name + ' | Estética e cuidados com a pele' + place
    const desc =
      site.description ||
      site.presentation ||
      'Conheça os procedimentos de estética' +
        place +
        ' e solicite seu horário com ' +
        site.name +
        '.'
    document.title = title
    document
      .querySelector('meta[name=description]')
      ?.setAttribute('content', desc)
    const url = location.origin + sitePath()
    const canonical = document.createElement('link')
    canonical.rel = 'canonical'
    canonical.href = url
    const json = document.createElement('script')
    json.type = 'application/ld+json'
    json.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'BeautySalon',
      url,
      name: site.name,
      description: desc,
      telephone: site.contact || undefined,
      areaServed: site.city || undefined,
    })
    const tags = Object.entries({
      title,
      description: desc,
      url,
      image: url + 'pele-1100.webp',
      type: 'website',
    }).map(([k, v]) => {
      const el = document.createElement('meta')
      el.setAttribute('property', 'og:' + k)
      el.content = v
      return el
    })
    document.head.append(canonical, json, ...tags)
    return () => [canonical, json, ...tags].forEach((el) => el.remove())
  }, [site])
  return null
}
