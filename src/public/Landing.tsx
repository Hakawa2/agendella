import { Results } from './Results'
import { style } from '@/lib/theme'
import { useEffect, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ArrowDown, ArrowUpRight, CalendarDays, Menu, X } from 'lucide-react'
import { Metadata } from '@/app/Metadata'
import { formatPrice, localTime } from '@/lib/format'
import { whatsapp } from '@/lib/whatsapp'
import { call, type Site } from './api'
import { AvailabilityBanner } from './AvailabilityBanner'
import { Picker } from '@/features/booking/Picker'

function Jewel({ portrait }: { portrait?: string }) {
  const holder = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const node = holder.current
    if (!node) return
    const preference = matchMedia(
      '(min-width: 960px) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
    )
    let disposed = false,
      stop: (() => void) | undefined
    const start = () => {
      if (!disposed)
        import('./jewel')
          .then((m) => {
            if (!disposed && preference.matches && !stop) stop = m.mount(node)
          })
          .catch(() => {})
    }
    const update = () => {
      node.removeEventListener('pointerenter', start)
      stop?.()
      stop = undefined
      if (preference.matches)
        node.addEventListener('pointerenter', start, { once: true })
    }
    preference.addEventListener('change', update)
    update()
    return () => {
      disposed = true
      preference.removeEventListener('change', update)
      node.removeEventListener('pointerenter', start)
      stop?.()
    }
  }, [])
  return (
    <div ref={holder} className="portrait">
      <img
        fetchPriority="high"
        width="1100"
        height="1100"
        src={portrait || '/pele-1100.webp'}
        onError={(e) => {
          if (portrait) e.currentTarget.src = '/pele-1100.webp'
        }}
        srcSet={
          portrait ? undefined : '/pele-640.webp 640w, /pele-1100.webp 1100w'
        }
        sizes="(max-width: 740px) 91vw, 46vw"
        alt={
          portrait ? 'Retrato profissional' : 'Retrato editorial em luz natural'
        }
      />
      <div className="glaze" aria-hidden="true" />
      <svg className="halo" viewBox="0 0 600 600" aria-hidden="true">
        <g fill="none" stroke="currentColor" strokeWidth=".7">
          <ellipse
            cx="300"
            cy="300"
            rx="316"
            ry="317"
            strokeDasharray="2 4"
            opacity=".7"
          />
          <g transform="rotate(-21 300 300)">
            <path
              d="M -40 300 A 340 118 0 0 0 640 300 M -40 300 A 340 118 0 0 1 96 205 M 504 205 A 340 118 0 0 1 640 300"
              opacity=".75"
            />
            <circle cx="535" cy="385" r="6" fill="white" />
          </g>
        </g>
      </svg>
      <div className="orbit" aria-hidden="true">
        <span>✦</span>
      </div>
      <div className="seal" aria-hidden="true">
        <svg viewBox="0 0 120 120">
          <defs>
            <path
              id="circle"
              d="M60,60 m-45,0 a45,45 0 1,1 90,0 a45,45 0 1,1 -90,0"
            />
          </defs>
          <text>
            <textPath href="#circle" textLength="281">
              BELEZA NATURAL • CUIDADO INDIVIDUAL •{' '}
            </textPath>
          </text>
        </svg>
        <img width="42" height="42" src="/flor.svg" alt="" />
      </div>
    </div>
  )
}

export function Landing() {
  const [open, toggle] = useState(false)
  const [chosen, choose] = useState(
    () => new URLSearchParams(location.search).get('servico') || '',
  )
  const [selectedMonth, setMonth] = useState('')
  const q = useQuery({
    queryKey: ['site'],
    queryFn: ({ signal }) => call<Site>('public_site', {}, undefined, signal),
  })
  const site = q.data,
    services = site?.services ?? [],
    contact = whatsapp(site?.contact)
  const service = services.find((s) => s.id === chosen)
  const month =
    selectedMonth ||
    localTime(new Date(), site?.timezone).date.slice(0, 7) + '-01'
  const feature = site?.gallery.find((i) => i.featured)
  const ready = Boolean(site)
  useEffect(() => {
    if (
      ready &&
      (location.pathname === '/agendar' || location.hash === '#agenda')
    )
      document.getElementById('agenda')?.scrollIntoView()
  }, [ready])
  return (
    <div className="studio" id="inicio" style={style(site?.tokens)}>
      <Metadata site={site} />
      <header className="wrap top">
        <a href="#inicio" className="brand">
          <img
            src={site?.logo || '/flor.svg'}
            onError={(e) => {
              e.currentTarget.src = '/flor.svg'
            }}
            width="44"
            height="44"
            alt=""
          />
          {site?.name || 'Agendella'}
        </a>
        <nav
          className={open ? 'expanded' : ''}
          id="links"
          onClick={() => toggle(false)}
        >
          <a href="#inicio">Início</a>
          {services.length > 0 && <a href="#servicos">Procedimentos</a>}
          {!!site?.gallery.length && <a href="#resultados">Resultados</a>}
          <a href="#agenda">Agenda</a>
          {contact && <a href={contact}>Contato</a>}
        </nav>
        <a href="#agenda" className="outlineBtn">
          Agendar <ArrowUpRight size={17} />
        </a>
        <button
          className="menu"
          aria-controls="links"
          aria-expanded={open}
          aria-label="Menu"
          onClick={() => toggle(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </header>
      {site && services.length > 0 && (
        <AvailabilityBanner
          month={month}
          service={service}
          select={(m) => {
            setMonth(m)
            document.getElementById('agenda')?.scrollIntoView()
          }}
        />
      )}
      <main>
        <section className="wrap hero">
          <div className="copy">
            <p className="eyebrow">Estética personalizada</p>
            <h1>
              Sua pele,
              <br />
              <em>no seu tempo.</em>
            </h1>
            <p className="intro">
              {site?.presentation ||
                'Tratamentos personalizados para realçar sua beleza natural. Escolha seu cuidado e encontre um horário.'}
            </p>
            <a className="cta" href="#agenda">
              <CalendarDays size={19} /> Agendar meu horário{' '}
              <ArrowUpRight size={19} />
            </a>
            <a
              className="explore"
              style={{ visibility: services.length ? 'visible' : 'hidden' }}
              href="#servicos"
            >
              <ArrowDown size={16} /> Conheça os procedimentos
            </a>
          </div>
          <Jewel key={site?.portrait} portrait={site?.portrait} />
        </section>
        {feature && (
          <div className="wrap focus-result">
            <Results key={feature.src} item={feature} />
          </div>
        )}
        {services.length > 0 && (
          <section className="wrap section" id="servicos">
            <p className="eyebrow">Cuidados</p>
            <h2>Procedimentos</h2>
            {services.map((s, i) => (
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
                  <p>{s.description}</p>
                </div>
                <span>
                  {s.duration} min{' '}
                  {s.price !== null && ' · ' + formatPrice(s.price)}
                </span>
                <ArrowUpRight />
              </a>
            ))}
          </section>
        )}
        {!!site?.gallery.length && (
          <section className="wrap section" id="resultados">
            <h2>Resultados</h2>
            <div className="grid gap-5 sm:grid-cols-2">
              {site.gallery.map((item) => (
                <Results key={item.src} item={item} />
              ))}
            </div>
          </section>
        )}
        {q.isPending && <div className="h-48" aria-hidden="true" />}
        <section id="agenda">
          <div className="wrap section">
            <div className="booking-title">
              <p className="eyebrow">Agenda</p>
              <h2>Escolha seu horário</h2>
              {contact && (
                <a href={contact} className="explore">
                  Falar pelo WhatsApp <ArrowUpRight size={16} />
                </a>
              )}
            </div>
            <div className="booking-panel">
              {q.isError ? (
                <button className="outlineBtn" onClick={() => q.refetch()}>
                  Falha ao carregar. Tentar novamente
                </button>
              ) : !site ? (
                <p role="status">Consultando a agenda…</p>
              ) : !services.length ? (
                <p>A agenda ainda não está aberta para reservas online.</p>
              ) : (
                <Picker
                  site={site}
                  service={service}
                  choose={choose}
                  month={month}
                  setMonth={setMonth}
                />
              )}
            </div>
          </div>
        </section>
      </main>
      <footer className="wrap">
        {site?.name || 'Agendella'} {site?.city && ' · ' + site.city}
        <a href="/login">Área profissional</a>
      </footer>
    </div>
  )
}
