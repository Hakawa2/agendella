import { Loading } from '@/app/Loading'
import { routePath } from '@/app/paths'
import { useApp } from '@/app/providers'
import { useState } from 'react'
import { whatsapp } from '@/lib/whatsapp'
import { when } from '@/features/booking/Receipt'
import type { Appointment } from './Actions'

export function Messages({
  item,
  zone,
  close,
  moved,
}: {
  moved: boolean
  item: Appointment
  zone: string
  close: () => void
}) {
  const [text, edit] = useState(() => {
    const time = when(item.starts_at, zone)
    const intro = 'Olá, ' + item.patient_name + '! '
    switch (item.status) {
      case 'refused':
        return (
          intro +
          'Não consegui aceitar seu pedido de ' +
          item.service_name +
          ' para ' +
          time +
          '. Podemos combinar outro horário?'
        )
      case 'cancelled':
        return (
          intro +
          'Seu atendimento de ' +
          item.service_name +
          ' para ' +
          time +
          ' foi cancelado.'
        )
      case 'expired':
        return (
          intro +
          'O prazo do pedido de ' +
          item.service_name +
          ' terminou. Quer consultar outro horário?'
        )
      case 'pending':
        return (
          intro +
          'Seu pedido de ' +
          item.service_name +
          ' mudou para ' +
          time +
          ' e ainda aguarda confirmação.'
        )
      default:
        return (
          intro +
          (moved ? 'Remarcamos seu horário. ' : '') +
          'Seu horário de ' +
          item.service_name +
          ' está confirmado para ' +
          time +
          '.'
        )
    }
  })
  const [notice, notify] = useState('')
  const { db } = useApp()
  const [secret, setSecret] = useState('')
  const [busy, setBusy] = useState(false)
  const confirmed = item.status === 'confirmed'
  const full = secret
    ? text +
      '\n\nGerencie seu horário em ' +
      location.origin +
      routePath('reserva') + '#token=' +
      secret
    : text
  const url = whatsapp(item.whatsapp, full)
  async function issue() {
    if (busy) return
    setBusy(true)
    setSecret('')
    try {
      const { data, error } = await db.functions.invoke('agenda', {
        headers: { 'Idempotency-Key': crypto.randomUUID() },
        body: { action: 'issue_link', payload: { appointment_id: item.id } },
      })
      if (error || !data?.token) throw Error()
      setSecret(data.token)
      notify('Link individual incluído. Compartilhe apenas com a paciente.')
    } catch {
      notify(
        'Não foi possível emitir o link. Verifique a reserva e tente gerar outro.',
      )
    } finally {
      setBusy(false)
    }
  }
  return (
    <section className="panel" aria-label="Mensagem manual">
      <h2>Mensagem para a paciente</h2>
      <label>
        Revise antes de enviar
        <textarea
          rows={5}
          value={text}
          onChange={(e) => {
            edit(e.target.value)
            notify('')
          }}
        />
      </label>
      <small>
        {item.whatsapp} · A conversa abre em outra aba. O envio é manual.
      </small>
      {confirmed && !secret && (
        <>
          <small>
            Gerar um link de gestão invalida o anterior desta reserva.
          </small>
          <button disabled={busy} className="primary" onClick={issue}>
            {busy ? <Loading label="Gerando" /> : 'Incluir link individual'}
          </button>
        </>
      )}
      {url && text.trim() && (!confirmed || secret) && (
        <a
          className="rounded-lg bg-primary p-3 text-center text-primary-foreground"
          href={url}
          target="_blank"
          rel="noreferrer"
        >
          Abrir WhatsApp
        </a>
      )}
      <div className="pair">
        <button
          disabled={(confirmed && !secret) || !text.trim()}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(full)
              notify('Mensagem copiada.')
            } catch {
              notify('Cópia indisponível. Use o botão de WhatsApp.')
            }
          }}
        >
          Copiar texto
        </button>
        <button onClick={close}>Fechar</button>
      </div>
      <p role="status">{notice}</p>
    </section>
  )
}
