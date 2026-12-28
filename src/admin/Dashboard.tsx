import { useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useApp } from '@/app/providers'
import { when } from '@/features/booking/Receipt'
import {
  Actions,
  type Appointment,
  type Service,
  type Saved,
} from '@/features/appointments/Actions'
import { Messages } from '@/features/appointments/Messages'

type Board = {
  day: string
  now: string
  timezone: string
  pending: Appointment[]
  daily: Appointment[]
  services: Service[]
  next: Pick<Appointment, 'service_name' | 'starts_at' | 'patient_name'> | null
}
const labels: Record<string, string> = {
  pending: 'Pendente',
  confirmed: 'Confirmado',
  expired: 'Expirado',
  refused: 'Recusado',
  cancelled: 'Cancelado',
  no_show: 'Ausência',
  completed: 'Concluído',
}
function offset(day: string, days: number) {
  return new Date(Date.parse(day) + days * 86400000).toISOString().slice(0, 10)
}

export function Dashboard() {
  const { db } = useApp()
  const [date, select] = useState('')
  const [moved, setMoved] = useState(false)
  const [message, show] = useState<Appointment>()
  const [notice, notify] = useState('')
  const [creating, create] = useState(false)
  const feedback = useRef<HTMLDivElement>(null)
  const query = useQuery({
    queryKey: ['dashboard', date],
    refetchInterval: 60000,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: 'always',
    queryFn: async ({ signal }) => {
      const { data, error } = await db
        .rpc('dashboard', date ? { day: date } : {})
        .abortSignal(signal)
      if (error) throw error
      return data as unknown as Board
    },
  })
  const board = query.data
  if (!board)
    return query.isPending ? (
      <p role="status">Consultando agenda…</p>
    ) : (
      <button onClick={() => query.refetch()}>
        Falha ao consultar. Tentar novamente
      </button>
    )
  const { day, timezone: zone, now, next, pending, daily, services } = board
  const saved: Saved = (item, action) => {
    setMoved(action === 'move' || action === 'approve_change')
    if (action === 'create') create(false)
    notify(
      action === 'message'
        ? ''
        : 'Agenda atualizada. ' + labels[item.status] + '.',
    )
    show(['complete', 'no_show'].includes(action) ? undefined : item)
    requestAnimationFrame(() => feedback.current?.focus())
  }
  const props = { day, services, zone, now, saved }
  function row(item: Appointment) {
    const expires =
      item.change_expires || (item.status === 'pending' && item.expires_at)
    return (
      <article
        key={item.id + ':' + item.version}
        className="grid min-w-0 gap-2 border-t pt-4 [overflow-wrap:anywhere]"
      >
        <strong>
          {when(item.starts_at, zone)} · {labels[item.status]}
        </strong>
        <h3>
          {item.patient_name} · {item.service_name}
        </h3>
        <small>{item.whatsapp}</small>
        {item.new_start && (
          <p>Horário solicitado · {when(item.new_start, zone)}</p>
        )}
        {expires && (
          <p className="text-primary">
            Expira em{' '}
            {Math.max(
              0,
              Math.ceil((Date.parse(expires) - Date.parse(now)) / 60000),
            )}{' '}
            min
          </p>
        )}
        <Actions {...props} item={item} />
      </article>
    )
  }
  return (
    <div className="schedule grid min-w-0 gap-4">
      <div tabIndex={-1} ref={feedback}>
        <p role="status">{notice}</p>
        {message && (
          <Messages
            moved={moved}
            key={message.id + ':' + message.version}
            item={message}
            zone={zone}
            close={() => show(undefined)}
          />
        )}
      </div>
      {query.isError && (
        <button onClick={() => query.refetch()}>
          Dados desatualizados. Tentar novamente
        </button>
      )}
      <section className="rounded-xl bg-primary p-5 text-primary-foreground [overflow-wrap:anywhere]">
        <p className="text-sm">Próximo confirmado</p>
        <h2>
          {next ? when(next.starts_at, zone) : 'Nenhum horário confirmado'}
        </h2>
        {next && (
          <p>
            {next.patient_name} · {next.service_name}
          </p>
        )}
      </section>
      <section className="panel">
        <h2>Pendências · {pending.length}</h2>
        {pending.length ? pending.map(row) : <small>Tudo em dia.</small>}
      </section>
      <section className="panel">
        <h2>Agenda do dia</h2>
        <label>
          Data · {zone.replaceAll('_', ' ')}
          <input
            type="date"
            value={day}
            onChange={(e) => select(e.target.value)}
          />
        </label>
        <div className="flex justify-between">
          <button onClick={() => select(offset(day, -1))}>← Anterior</button>
          <button onClick={() => select('')}>Hoje</button>
          <button onClick={() => select(offset(day, 1))}>Próximo →</button>
        </div>
        <p>
          {daily.filter((a) => a.status === 'confirmed').length} confirmados ·{' '}
          {daily.filter((a) => a.status === 'pending').length} pendentes
        </p>
        {services.length ? (
          <button className="primary" onClick={() => create(!creating)}>
            {creating ? 'Fechar cadastro' : '+ Novo atendimento'}
          </button>
        ) : (
          <small>Cadastre um serviço em Configurar agenda.</small>
        )}
        {creating && !!services.length && <Actions {...props} />}
        {daily.length ? (
          daily.map(row)
        ) : (
          <small>Nenhum atendimento nesta data.</small>
        )}
      </section>
    </div>
  )
}
