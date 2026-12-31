import { Loading } from '@/app/Loading'
import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { CalendarDays, Clock3, Layers3 } from 'lucide-react'
import { useApp } from '@/app/providers'
import { Editor } from '@/features/availability/Editor'
import { Services } from '@/features/services/Editor'
import type { Snapshot } from '@/features/availability/model'
import { localTime } from '@/lib/format'
import './schedule.css'

function Preview({ snapshot }: { snapshot: Snapshot }) {
  const { db } = useApp()
  const services = snapshot.services.filter((s) => s.active)
  const zone = snapshot.rules.timezone
  const [date, setDate] = useState(localTime(new Date(), zone).date)
  const [id, select] = useState('')
  const service = services.find((s) => s.id === id) ?? services[0]
  const slots = useQuery({
    queryKey: ['availability', service?.id, date],
    enabled: !!service?.id && !!date,
    refetchInterval: 60000,
    queryFn: async ({ signal }) => {
      const { data, error } = await db
        .rpc('availability', { service_id: service!.id!, from: date, to: date })
        .abortSignal(signal)
      if (error) throw error
      return (data as { days: { starts: string[] }[] }).days[0]!.starts
    },
  })
  return (
    <section className="panel">
      <h2>Horários disponíveis</h2>
      {!service ? (
        <p>Cadastre um serviço ativo para consultar a agenda.</p>
      ) : (
        <>
          <label>
            Serviço
            <select value={service.id} onChange={(e) => select(e.target.value)}>
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Data
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>
          <small>
            {service.duration_minutes} min + {service.buffer_minutes} min de
            pausa · {zone}
          </small>
          <div aria-live="polite">
            {!date ? (
              'Selecione uma data.'
            ) : slots.isError ? (
              <button onClick={() => slots.refetch()}>
                Falha ao consultar. Tentar novamente
              </button>
            ) : slots.isPending ? (
              <Loading label="Consultando" />
            ) : slots.data.length ? (
              <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                {slots.data.map((t) => (
                  <li
                    className="rounded-lg bg-secondary py-3 text-center font-medium"
                    key={t}
                  >
                    {localTime(new Date(t), zone).time}
                  </li>
                ))}
              </ul>
            ) : (
              <p>
                Nenhum horário disponível. Confira o período publicado, os
                turnos e a antecedência mínima.
              </p>
            )}
          </div>
        </>
      )}
    </section>
  )
}

const tabs = [
  ['Semana', CalendarDays],
  ['Serviços', Layers3],
  ['Prévia', Clock3],
] as const
export function Schedule({ tab, setTab }: { tab: number; setTab: (tab: number) => void }) {
  const { db } = useApp()
  const cache = useQueryClient()
  const [notice, show] = useState('')
  const snapshot = useQuery({
    queryKey: ['schedule'],
    refetchOnWindowFocus: false,
    queryFn: async ({ signal }) => {
      const { data, error } = await db
        .rpc('schedule_snapshot')
        .abortSignal(signal)
      if (error) throw error
      return data as Snapshot
    },
  })
  async function refresh() {
    await Promise.all(
      ['schedule', 'availability', 'month_summary'].map((key) =>
        cache.invalidateQueries({ queryKey: [key] }),
      ),
    )
    show('Agenda salva. A prévia já considera as alterações.')
  }
  if (snapshot.isPending) return <Loading label="Carregando sua agenda" variant="panel" />
  if (!snapshot.data)
    return (
      <button onClick={() => snapshot.refetch()}>
        Erro ao carregar agenda. Tentar novamente
      </button>
    )
  const { services, ...initial } = snapshot.data
  return (
    <div className="schedule">
      <div className="mb-5 grid grid-cols-3 gap-1 rounded-xl bg-muted p-1">
        {tabs.map(([title, Icon], i) => (
          <button
            key={title}
            aria-pressed={tab === i}
            onClick={() => {
              setTab(i)
              show('')
            }}
          >
            <Icon />
            {title}
          </button>
        ))}
      </div>
      {snapshot.isError ? (
        <button onClick={() => snapshot.refetch()}>
          Falha ao atualizar. Tentar novamente
        </button>
      ) : (
        notice && (
          <p className="mb-3" role="status">
            {notice}
          </p>
        )
      )}
      <div hidden={tab !== 0}>
        <Editor
          key={initial.rules.version}
          initial={initial}
          refresh={refresh}
        />
      </div>
      <div hidden={tab !== 1}>
        <Services
          services={services}
          refresh={() => cache.invalidateQueries()}
        />
      </div>
      {tab === 2 && <Preview snapshot={snapshot.data} />}
    </div>
  )
}
