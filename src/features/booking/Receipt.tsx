import { useState } from 'react'
import { whatsapp } from '@/lib/whatsapp'
import type { Confirmation } from '@/public/api'
export function when(value: string, zone: string) {
  return new Date(value).toLocaleString('pt-BR', {
    timeZone: zone,
    dateStyle: 'short',
    timeStyle: 'short',
  })
}
export function Receipt({
  result,
  zone,
}: {
  result: Confirmation
  zone: string
}) {
  const [copied, set] = useState('')
  const time = when(result.start, zone)
  const message =
    'Olá! Solicitei ' +
    result.name +
    ' pelo site para ' +
    time +
    '. Aguardo sua confirmação.'
  const url = whatsapp(result.contact, message)
  return (
    <div className="receipt" role="status">
      <span className="sr-only">Solicitação recebida</span>
      <p>
        {result.name} · {result.duration} min
        <br />
        {time}
      </p>
      <p>
        {result.status === 'pending'
          ? 'Aguarde a confirmação pelo WhatsApp. A reserva temporária vale até ' +
            when(result.expires, zone) +
            '.'
          : 'O pedido já foi registrado. Consulte a profissional para confirmar o estado atual.'}
      </p>
      {url && result.status === 'pending' && (
        <>
          <p>Seu pedido já está na agenda. Se quiser, avise a profissional.</p>
          <a className="cta" href={url} target="_blank" rel="noreferrer">
            Avisar pelo WhatsApp
          </a>
          <button
            type="button"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(message)
                set('Mensagem copiada.')
              } catch {
                set(message)
              }
            }}
          >
            Copiar mensagem
          </button>
          <small>
            {copied} {result.contact}
          </small>
        </>
      )}
    </div>
  )
}
