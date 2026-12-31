import { useState } from 'react'
import { ArrowUpRight, MessageCircle } from 'lucide-react'
import type { Service } from './api'
import { formatPrice } from '@/lib/format'
import { whatsapp } from '@/lib/whatsapp'
import './catalog.css'

type Props = {
  services: Service[]
  contact?: string | null
  choose: (id: string) => void
}

const filters = [
  ['all', 'Todos'],
  ['facial', 'Faciais'],
  ['corporal', 'Corporais'],
] as const

export function Catalog({ services, contact, choose }: Props) {
  const [filter, setFilter] = useState<string>('all')
  const packages = services.flatMap(s =>
    s.package_price && s.price != null ? [{ ...s, total: s.package_price }] : [],
  )
  const available = filters.filter(([key]) =>
    key === 'all' || services.some(s => s.category === key),
  )
  const current = available.some(([key]) => key === filter) ? filter : 'all'
  const filtered = services.filter(s => current === 'all' || s.category === current)

  return (
    <>
      {packages.length > 0 && (
        <section className="wrap packageSection" id="pacotes" aria-labelledby="packages-title">
          <p className="eyebrow">Pacotes</p>
          <h2 id="packages-title">Seu momento, <em>mais vezes.</em></h2>
          <div className="packageGrid">
            {packages.map(s => {
              const url = whatsapp(contact,
                'Olá! Tenho interesse no pacote de ' + s.name + ' de ' +
                formatPrice(s.total) + '. Quantas sessões estão incluídas e qual é a validade?')
              return (
                <article key={s.id} className="packageCard">
                  <svg viewBox="0 0 340 340" aria-hidden="true">
                    {Array.from({ length: 30 }, (_, i) => (
                      <ellipse key={i} cx="170" cy="170" rx="147" ry={52 + i * 1.7}
                        transform={'rotate(' + (i * 6) + ' 170 170)'} />
                    ))}
                  </svg>
                  <h3>{s.name}</h3>
                  <p className="packageTotal"><small>Pacote</small>{formatPrice(s.total)}</p>
                  <p>Sessão avulsa · {formatPrice(s.price)}</p>
                  {url ? (
                    <a href={url} aria-label={'Consultar pacote de ' + s.name + ' pelo WhatsApp'}>
                      <MessageCircle size={17}/> Consultar pacote
                    </a>
                  ) : (
                    <a href="#agenda" onClick={() => choose(s.id)}
                      aria-label={'Ver horários avulsos de ' + s.name}>
                      Ver horários avulsos <ArrowUpRight size={17}/>
                    </a>
                  )}
                </article>
              )
            })}
          </div>
          <p className="packageNote">
            Consulte a quantidade de sessões e a validade com a profissional.
            A agenda online reserva uma sessão por vez.
          </p>
        </section>
      )}
      <section className="wrap section" id="servicos">
        <p className="eyebrow">Cuidados</p>
        <h2>Procedimentos</h2>
        {available.length > 1 && (
          <div className="catalogFilters" role="group" aria-label="Categoria do procedimento">
            {available.map(([key, label]) => (
              <button key={key} aria-pressed={current === key} onClick={() => setFilter(key)}>
                {label}
              </button>
            ))}
          </div>
        )}
        {filtered.map((s, i) => (
          <a
            key={s.id}
            className="service"
            href="#agenda"
            onClick={() => choose(s.id)}
          >
            <div>
              {s.image && (
                <img
                  className="mb-3 size-20 rounded-lg object-cover"
                  src={s.image}
                  onError={(e) => (e.currentTarget.hidden = true)}
                  loading="lazy"
                  alt=""
                />
              )}
              <small className="eyebrow">
                {String(i + 1).padStart(2, '0')}
              </small>
              <h3>{s.name}</h3>
              {s.description && <p>{s.description}</p>}
            </div>
            <span>
              {s.duration} min{' '}
              {s.price !== null && ' · ' + formatPrice(s.price)}
            </span>
            <ArrowUpRight />
          </a>
        ))}
      </section>
    </>
  )
}
