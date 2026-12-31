import { Loading } from '@/app/Loading'
import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { call, type Site, type Service, type Confirmation } from '@/public/api'
import { formatPrice } from '@/lib/format'
import { useRequestKey } from '@/features/availability/useRequestKey'
import { Receipt, when } from './Receipt'

export function Request({
  site,
  service,
  slot,
  openedAt,
  close,
  conflict,
  saved,
}: {
  site: Site
  service: Service
  slot: string
  openedAt: number
  close: () => void
  conflict: () => void
  saved: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const lock = useRef(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<Confirmation>()
  const key = useRequestKey()
  const zone = site.timezone
  useEffect(() => {
    if (slot) dialog.current?.showModal()
    else dialog.current?.close()
  }, [slot])
  const deadline = site.pending_hours
    ? Math.min(Date.parse(slot), openedAt + site.pending_hours * 3600000)
    : Date.parse(slot)
  return (
    <dialog
      ref={dialog}
      aria-labelledby="booking-title"
      onCancel={(e) => {
        if (busy) e.preventDefault()
      }}
      onClose={() => {
        setError('')
        close()
      }}
    >
      <div className="modalHeading">
        <h3 id="booking-title">{result ? 'Solicitação recebida' : service.name}</h3>
        <button
          type="button"
          aria-label="Fechar"
          disabled={busy}
          onClick={() => dialog.current?.close()}
        >
          <X />
        </button>
      </div>
      {result ? (
        <Receipt result={result} zone={zone} />
      ) : (
        <form
          onSubmit={async (e) => {
            e.preventDefault()
            if (lock.current) return
            const fields = new FormData(e.currentTarget)
            const name = String(fields.get('name')).trim()
            const whatsapp = String(fields.get('whatsapp')).replace(/\D/g, '')
            if (name.length < 2) return setError('Informe seu nome.')
            if (!/^(55)?[1-9]\d9\d{8}$/.test(whatsapp))
              return setError('Confira o WhatsApp com DDD e nove dígitos.')
            const payload = {
              name,
              whatsapp,
              service_id: service.id,
              starts_at: slot,
            }
            lock.current = true
            setBusy(true)
            setError('')
            try {
              const confirmation = await call<Confirmation>(
                'book',
                payload,
                key.forPayload(payload),
              )
              setResult(confirmation)
              saved()
            } catch (err) {
              const reason = err instanceof Error ? err.message : ''
              if (['SLOT_TAKEN', 'DEADLINE_PASSED'].includes(reason)) {
                key.clear()
                conflict()
                return
              }
              setError(
                reason === 'INVALID_INPUT'
                  ? 'Confira o nome e o WhatsApp.'
                  : 'Não conseguimos confirmar o recebimento. Tente enviar de novo com os mesmos dados.',
              )
            } finally {
              lock.current = false
              setBusy(false)
            }
          }}
        >
          {slot && (
            <>
              <p>
                {when(slot, zone)} · {service.duration} min{' '}
                {formatPrice(service.price)}
              </p>
              <small>
                O horário ficará reservado até{' '}
                {when(new Date(deadline).toISOString(), zone)}, sujeito à
                confirmação da profissional.
              </small>
            </>
          )}
          <label>
            Nome
            <input
              name="name"
              autoComplete="name"
              required
              minLength={2}
              maxLength={100}
              readOnly={busy}
            />
          </label>
          <label>
            WhatsApp com DDD
            <input
              name="whatsapp"
              type="tel"
              autoComplete="tel"
              placeholder="(19) 99999-9999"
              required
              maxLength={24}
              readOnly={busy}
            />
          </label>
          <small>
            Usamos seus dados para identificar o pedido e entrar em contato
            sobre este atendimento.
          </small>
          {error && <p role="alert">{error}</p>}
          <button className="cta" disabled={busy}>
            {busy ? <Loading label="Enviando" /> : 'Solicitar agendamento'}
          </button>
        </form>
      )}
    </dialog>
  )
}
