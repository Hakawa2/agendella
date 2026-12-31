import { Loading } from '@/app/Loading'
import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { useRequestKey } from '@/features/availability/useRequestKey'
import { localTime } from '@/lib/format'
import { whatsapp } from '@/lib/whatsapp'
import { when } from '@/features/booking/Receipt'
import { call, type Day } from './api'
import '@/admin/schedule.css'

type Booking = {
  service: string
  service_id: string
  starts_at: string
  timezone: string
  duration: number
  version: number
  contact: string | null
  deadline: string
  can_cancel: boolean
  can_request: boolean
  can_withdraw: boolean
  status: string
  change: null | { id: string; new_start: string; expires_at: string }
}
function Manage({ token }: { token: string | null }) {
  const [booking, set] = useState<Booking>()
  const [mode, choose] = useState('')
  const [day, date] = useState('')
  const [slots, list] = useState<string[]>()
  const [slot, pick] = useState('')
  const [error, warn] = useState('')
  const [busy, wait] = useState(false)
  const [attempt, retry] = useState(0)
  const key = useRequestKey()
  useEffect(() => {
    if (!token) return
    const ac = new AbortController()
    call<Booking>('manage', { token }, undefined, ac.signal)
      .then(set)
      .catch((e) => {
        if (!ac.signal.aborted)
          warn(
            e.message === 'LINK_UNAVAILABLE'
              ? 'Link indisponível. Solicite outro à profissional.'
              : 'Falha na consulta.',
          )
      })
    return () => ac.abort()
  }, [token, attempt])
  const service = booking?.service_id
  useEffect(() => {
    if (!service || !day || mode !== 'request_change') return
    const ac = new AbortController()
    call<{ days: Day[] }>(
      'availability',
      { service_id: service, from: day, to: day },
      undefined,
      ac.signal,
    )
      .then((r) => list(r.days[0]?.starts ?? []))
      .catch(() => {
        if (!ac.signal.aborted) warn('Não foi possível consultar a agenda.')
      })
    return () => ac.abort()
  }, [day, mode, service])
  const restart = () => {
    set(undefined)
    choose('')
    pick('')
    date('')
    list(undefined)
    warn('')
    retry((v) => v + 1)
  }
  async function submit() {
    if (!booking || busy) return
    const payload = {
      token,
      version: booking.version,
      ...(mode === 'cancel'
        ? { confirmed: true }
        : mode === 'withdraw_change'
          ? { change_id: booking.change?.id }
          : { new_start: slot }),
    }
    wait(true)
    warn('')
    try {
      set(
        await call<Booking>(
          mode,
          payload,
          key.forPayload({ mode, ...payload }),
        ),
      )
      key.clear()
      choose('')
      pick('')
      date('')
      list(undefined)
    } catch (e) {
      const reason = e instanceof Error ? e.message : ''
      if (reason === 'LINK_UNAVAILABLE') {
        set(undefined)
        warn('Link indisponível. Solicite outro à profissional.')
      } else
        warn(
          ['STALE_VERSION', 'DEADLINE_PASSED', 'SLOT_TAKEN'].includes(reason)
            ? 'A disponibilidade mudou. Atualize a reserva.'
            : 'Falha de comunicação. Tente novamente.',
        )
    } finally {
      wait(false)
    }
  }
  const b = booking
  const contact = whatsapp(b?.contact)
  return (
    <main className="schedule mx-auto max-w-md p-page">
      <section className="panel">
        <h1 className="font-display text-3xl">Minha reserva</h1>
        {!token ? (
          <p>Reabra o link original da mensagem.</p>
        ) : !b ? (
          !error && <Loading label="Consultando" variant="panel" />
        ) : b.status === 'cancelled' ? (
          <p role="status">Reserva cancelada.</p>
        ) : (
          <>
            <h2>{b.service}</h2>
            <p>
              Confirmado · {when(b.starts_at, b.timezone)} · {b.duration} min
            </p>
            {b.change && (
              <p role="status">
                Troca para {when(b.change.new_start, b.timezone)} em análise até{' '}
                {when(b.change.expires_at, b.timezone)}. Seu horário atual
                continua confirmado.
              </p>
            )}
            <small>
              {b.can_cancel
                ? 'Você pode alterar ou cancelar até ' +
                  when(b.deadline, b.timezone)
                : 'O prazo para alterações online terminou. Fale com a profissional.'}
            </small>
            {!mode ? (
              <>
                {b.can_request && (
                  <button
                    className="primary"
                    onClick={() => choose('request_change')}
                  >
                    Solicitar outro horário
                  </button>
                )}
                {b.can_withdraw && (
                  <button onClick={() => choose('withdraw_change')}>
                    Desistir da troca
                  </button>
                )}
                {b.can_cancel && (
                  <button onClick={() => choose('cancel')}>
                    Cancelar reserva
                  </button>
                )}
              </>
            ) : (
              <>
                {mode === 'request_change' ? (
                  <>
                    <label>
                      Nova data
                      <input
                        type="date"
                        value={day}
                        disabled={busy}
                        onChange={(e) => {
                          date(e.target.value)
                          pick('')
                          list(undefined)
                          warn('')
                        }}
                      />
                    </label>
                    {day && !slots && !error && <Loading label="Consultando" variant="panel" />}
                    {slots &&
                      (!slots.length ? (
                        <p>Sem horários nesta data.</p>
                      ) : (
                        <label>
                          Horário
                          <select
                            disabled={busy}
                            value={slot}
                            onChange={(e) => pick(e.target.value)}
                          >
                            <option value="">Selecione</option>
                            {slots.map((t) => (
                              <option key={t} value={t}>
                                {localTime(new Date(t), b.timezone).time}
                              </option>
                            ))}
                          </select>
                        </label>
                      ))}
                  </>
                ) : (
                  <p>
                    {mode === 'cancel'
                      ? 'Isso libera sua reserva e qualquer troca em análise.'
                      : 'Seu horário original será mantido.'}
                  </p>
                )}
                <button
                  disabled={busy || (mode === 'request_change' && !slot)}
                  className="primary"
                  onClick={submit}
                >
                  {busy
                    ? <Loading label="Salvando" />
                    : mode === 'cancel'
                      ? 'Confirmar cancelamento'
                      : mode === 'withdraw_change'
                        ? 'Confirmar desistência'
                        : 'Enviar pedido de troca'}
                </button>
                <button
                  disabled={busy}
                  onClick={() => {
                    choose('')
                    date('')
                    pick('')
                    list(undefined)
                    warn('')
                  }}
                >
                  Voltar
                </button>
              </>
            )}
            {contact && (
              <a href={contact} rel="noreferrer" className="underline">
                Falar pelo WhatsApp
              </a>
            )}
          </>
        )}
        {error && (
          <>
            <p role="alert">{error}</p>
            <button disabled={busy} onClick={restart}>
              Atualizar reserva
            </button>
          </>
        )}
      </section>
    </main>
  )
}
export function mount(token: string | null) {
  document.title = 'Minha reserva'
  createRoot(document.getElementById('root')!).render(<Manage token={token} />)
}
