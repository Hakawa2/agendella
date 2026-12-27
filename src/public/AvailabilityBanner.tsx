import { useQuery } from '@tanstack/react-query'
import { call, dateLabel, type Service, type Summary } from './api'
export function AvailabilityBanner({
  month,
  service,
  select,
}: {
  month: string
  service?: Service
  select: (m: string) => void
}) {
  const q = useQuery({
    queryKey: ['month_summary', month, service?.id],
    queryFn: ({ signal }) =>
      call<Summary>(
        'month_summary',
        { month, service_id: service?.id },
        undefined,
        signal,
      ),
  })
  const s = q.data
  if (q.isError || !s) return null
  const n = s.available_days
  if (n > s.scarcity_days) return null
  const label = dateLabel(month, { month: 'long' })
  return (
    <aside className="notice" role="status">
      {service && service.name + ' · '}
      {!s.published
        ? 'Agenda de ' + label + ' ainda fechada'
        : n === 0
          ? 'Sem horários livres em ' + label
          : n === 1
            ? 'Último dia com horários em ' + label
            : 'Restam ' + n + ' dias com horários em ' + label}
      {n === 0 && s.next_available_month && (
        <button onClick={() => select(s.next_available_month!)}>
          Ver {dateLabel(s.next_available_month, { month: 'long' })} →
        </button>
      )}
    </aside>
  )
}
