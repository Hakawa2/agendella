import { Loading } from '@/app/Loading'
import { useRef, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useApp } from '@/app/providers'
import { useRequestKey } from '@/features/availability/useRequestKey'
import { localTime } from '@/lib/format'

export type Appointment = {
  id: string
  version: number
  status: string
  patient_name: string
  whatsapp: string
  service_name: string
  starts_at: string
  ends_at: string
  expires_at: string | null
  change_id?: string | null
  new_start?: string | null
  change_expires?: string | null
}
export type Service = { id: string; name: string }
export type Saved = (item: Appointment, action: string) => void

const labels: Record<string, string> = {
  approve_change: 'Aprovar troca',
  reject_change: 'Recusar troca',
  create: 'Salvar atendimento',
  confirm: 'Confirmar',
  refuse: 'Recusar',
  cancel: 'Cancelar reserva',
  move: 'Remarcar',
  complete: 'Concluir',
  no_show: 'Registrar ausência',
}
export function Actions({
  item,
  day,
  services,
  zone,
  saved,
  now,
}: {
  item?: Appointment
  day: string
  zone: string
  services: Service[]
  now: string
  saved: Saved
}) {
  const { db } = useApp()
  const cache = useQueryClient()
  const request = useRequestKey()
  const [busy, setBusy] = useState(false)
  const lock = useRef(false)
  const [error, warn] = useState('')
  const [mode, choose] = useState('')
  const time = item && localTime(new Date(item.starts_at), zone)
  async function run(action: string, fields: Record<string, string> = {}) {
    if (lock.current) return
    const payload = item
      ? {
          action,
          appointment_id: item.id,
          version: item.version,
          ...(action.endsWith('_change') ? { change_id: item.change_id! } : {}),
          ...fields,
        }
      : { action, ...fields }
    lock.current = true
    setBusy(true)
    warn('')
    try {
      const { data, error } = await db.rpc('appointment_action', {
        payload,
        request_id: request.forPayload(payload),
      })
      if (error) throw error
      request.clear()
      choose('')
      saved(data as unknown as Appointment, action)
    } catch (e) {
      const code = e instanceof Error ? e.message : ''
      warn(
        code === 'SLOT_TAKEN'
          ? 'Horário ocupado ou fora do expediente. Escolha outro horário.'
          : code === 'STALE_VERSION' || code === 'DEADLINE_PASSED'
            ? 'A reserva mudou ou o prazo venceu. Confira a agenda atualizada.'
            : code === 'INVALID_INPUT'
              ? 'Confira os dados e o horário.'
              : 'Não foi possível verificar a operação. Confira a agenda ou tente novamente com os mesmos dados.',
      )
    } finally {
      void cache.invalidateQueries()
      lock.current = false
      setBusy(false)
    }
  }
  const active = item && ['pending', 'confirmed'].includes(item.status)
  const started = item && Date.parse(item.starts_at) <= Date.parse(now)
  const options = !active
    ? []
    : started
      ? [
          'no_show',
          ...(Date.parse(item.ends_at) <= Date.parse(now) ? ['complete'] : []),
        ]
      : [
          ...(item.status === 'pending' ? ['confirm', 'refuse'] : []),
          ...(item.change_id ? ['approve_change', 'reject_change'] : ['move']),
          'cancel',
        ]
  const operation = item ? mode : 'create'
  return (
    <div className="grid min-w-0 gap-2">
      {item && !mode && (
        <div className="flex flex-wrap gap-2">
          {options.map((action) => (
            <button
              className={action === 'confirm' ? 'primary px-4' : 'border px-3'}
              key={action}
              disabled={busy}
              onClick={() =>
                action === 'confirm' ? void run(action) : choose(action)
              }
            >
              {busy && action === 'confirm' ? <Loading label="Confirmando" /> : labels[action]}
            </button>
          ))}
          {['confirmed', 'cancelled', 'refused', 'expired'].includes(
            item.status,
          ) && (
            <button disabled={busy} onClick={() => saved(item, 'message')}>
              Mensagem
            </button>
          )}
        </div>
      )}
      {operation && (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            const fields = Object.fromEntries(
              new FormData(e.currentTarget),
            ) as Record<string, string>
            void run(operation, fields)
          }}
        >
          {!item && (
            <>
              <label>
                Nome da paciente
                <input name="name" required minLength={2} maxLength={100} />
              </label>
              <label>
                WhatsApp com DDD
                <input type="tel" name="whatsapp" required maxLength={24} />
              </label>
              <label>
                Procedimento
                <select name="service_id" required>
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </label>
            </>
          )}
          {['create', 'move'].includes(operation) ? (
            <label>
              Data e hora local
              <input
                type="datetime-local"
                name="local_start"
                required
                defaultValue={
                  time ? time.date + 'T' + time.time : day + 'T09:00'
                }
              />
            </label>
          ) : (
            <p>Deseja realmente {labels[operation]?.toLowerCase()}?</p>
          )}
          <button className="primary" disabled={busy}>
            {busy ? <Loading label="Salvando" /> : labels[operation]}
          </button>
          {item && (
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                choose('')
                warn('')
              }}
            >
              Voltar
            </button>
          )}
        </form>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  )
}
