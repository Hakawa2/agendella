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
