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
  const url = whatsapp(item.whatsapp, text)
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
      {url && text.trim() && (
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
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(text)
              notify('Mensagem copiada.')
            } catch {
              notify('Selecione o texto acima para copiar.')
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
