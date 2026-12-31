import { Loading } from '@/app/Loading'
import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { localTime } from '@/lib/format'
import {
  call,
  dateLabel,
  type Service,
  type Site,
  type Day,
} from '@/public/api'
import { Request } from './Request'

function shift(month: string, n: number) {
  const date = new Date(month + 'T00:00:00Z')
  date.setUTCMonth(date.getUTCMonth() + n)
  return date.toISOString().slice(0, 10)
}
export function Picker({
  site,
  service,
  choose,
  month,
  setMonth,
}: {
  site: Site
  service?: Service
  choose: (v: string) => void
  month: string
  setMonth: (v: string) => void
}) {
  const [day, select] = useState('')
  const [slot, pick] = useState('')
  const [openedAt, setOpenedAt] = useState(0)
  const [warning, warn] = useState('')
  const [finished, finish] = useState(false)
  const cache = useQueryClient()
  const today = localTime(new Date(), site.timezone).date
  const end = new Date(Date.parse(shift(month, 1)) - 86400000)
    .toISOString()
    .slice(0, 10)
  const q = useQuery({
    queryKey: ['availability', service?.id, month],
    enabled: !!service,
    queryFn: ({ signal }) =>
      call<{ days: Day[] }>(
        'availability',
        { service_id: service?.id, from: month, to: end },
        undefined,
        signal,
      ),
  })
  const days = q.data?.days || []
  const selected =
    days.find((d) => d.day === day && d.starts.length) ??
    days.find((d) => d.starts.length)
  function refresh() {
    for (const name of ['availability', 'month_summary'])
      void cache.invalidateQueries({ queryKey: [name] })
  }
  function change(n: number) {
    setMonth(shift(month, n))
    select('')
    warn('')
  }
  return (
    <div className="max-w-xl">
      <label>
        Procedimento
        <select
          value={service?.id || ''}
          onChange={(e) => {
            choose(e.target.value)
            select('')
            pick('')
            warn('')
          }}
        >
          <option value="">Selecione um procedimento</option>
          {site.services.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} · {s.duration} min
            </option>
          ))}
        </select>
      </label>
      {warning && <p role="alert">{warning}</p>}
      {service && (
        <>
          <div className="month">
            <button
              aria-label="Mês anterior"
              disabled={month.slice(0, 7) <= today.slice(0, 7)}
              onClick={() => change(-1)}
            >
              <ChevronLeft />
            </button>
            {dateLabel(month, { month: 'long', year: 'numeric' })}
            <button aria-label="Próximo mês" onClick={() => change(1)}>
              <ChevronRight />
            </button>
          </div>
          {q.isError ? (
            <button className="outlineBtn" onClick={() => q.refetch()}>
              Falha na consulta. Tentar novamente
            </button>
          ) : q.isPending ? (
            <Loading label="Consultando horários" variant="calendar" />
          ) : !selected ? (
            <p>
              Sem horários disponíveis neste mês. Consulte o próximo mês ou
              outro procedimento.
            </p>
          ) : (
            <>
              <div className="days">
                {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map((d) => (
                  <small key={d}>{d}</small>
                ))}
                {days.map((d, i) => (
                  <button
                    key={d.day}
                    style={
                      i === 0
                        ? { gridColumnStart: new Date(month).getUTCDay() + 1 }
                        : undefined
                    }
                    aria-label={dateLabel(d.day, { dateStyle: 'full' })}
                    aria-pressed={d === selected}
                    disabled={!d.starts.length}
                    onClick={() => {
                      select(d.day)
                      warn('')
                    }}
                  >
                    {Number(d.day.slice(-2))}
                  </button>
                ))}
              </div>
              <p className="mt-6">
                {dateLabel(selected.day, {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                })}{' '}
                · {site.timezone.split('/').pop()?.replaceAll('_', ' ')}
              </p>
              <div className="times">
                {selected.starts.map((t) => (
                  <button
                    className="slot"
                    key={t}
                    onClick={() => {
                      setOpenedAt(Date.now())
                      pick(t)
                      warn('')
                    }}
                  >
                    {localTime(new Date(t), site.timezone).time}
                  </button>
                ))}
              </div>
            </>
          )}
          <Request
            service={service}
            site={site}
            slot={slot}
            openedAt={openedAt}
            close={() => {
              pick('')
              if (finished) {
                choose('')
                finish(false)
                warn('Pedido recebido. Aguarde a confirmação pelo WhatsApp.')
              }
            }}
            saved={() => {
              finish(true)
              refresh()
            }}
            conflict={() => {
              pick('')
              warn(
                'Esse horário ficou indisponível. Selecione outro, seus dados foram mantidos.',
              )
              refresh()
            }}
          />
        </>
      )}
    </div>
  )
}
