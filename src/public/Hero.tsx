import { useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { HeroMedia } from './HeroMedia'
import { ServiceBubbles } from './ServiceBubbles'

import type { Site } from './api'

// public_site already filters out inactive services. Never keep a copy of their names or prices.
export function heroHighlights({
  services,
  hero,
}: Pick<Site, 'services' | 'hero'>) {
  const active = new Map(services.map((service) => [service.id, service]))
  const choices =
    hero?.highlights ??
    services.map(({ id }) => ({ id, icon: 'neutral' as const }))
  const highlights = []
  for (const { id, icon } of choices) {
    const service = active.get(id)
    if (!service) continue
    highlights.push({ service, icon })
    active.delete(id)
    if (highlights.length === 5) break
  }
  return highlights
}

export function Hero({
  site,
  onBook,
}: {
  site?: Site
  onBook: (id: string) => void
}) {
  const [paused, setPaused] = useState(false)
  const highlights = site ? heroHighlights(site) : []
  return (
    <section className="cover" aria-labelledby="cover-title">
      <HeroMedia
        portrait={site?.portrait}
        hero={site?.hero}
        paused={paused}
        onPausedChange={setPaused}
      />
      <div className="copy">
        <p className="eyebrow">{site?.city || 'Estética facial e corporal'}</p>
        <h1 id="cover-title">
          Sua autoestima
          <br />
          <em>em boas mãos.</em>
        </h1>
        <p className="intro">
          {site?.presentation ||
            (site?.name
              ? 'Estética facial e corporal com o toque de ' + site.name + '.'
              : 'Atendimento personalizado para o rosto e o corpo.')}
        </p>
        <a className="cta" href="#agenda">
          Agendar meu horário <ArrowUpRight />
        </a>
      </div>
      <ServiceBubbles items={highlights} onBook={onBook} />
    </section>
  )
}
