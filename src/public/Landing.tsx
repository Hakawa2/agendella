import { useEffect, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ArrowDown, ArrowUpRight, CalendarDays, Menu, X } from 'lucide-react'
import { Metadata } from '@/app/Metadata'
import { formatPrice, localTime } from '@/lib/format'
import { whatsapp } from '@/lib/whatsapp'
import { call, type Site } from './api'
import { AvailabilityBanner } from './AvailabilityBanner'
import { Picker } from '@/features/booking/Picker'

function Jewel() {
  const holder = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const node = holder.current
    if (
      !node ||
      !matchMedia(
        '(min-width: 960px) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
      ).matches
    )
      return
    let disposed = false,
      stop: (() => void) | undefined
    const start = () => {
      if (!disposed)
        import('./jewel')
          .then((m) => {
            if (!disposed) stop = m.mount(node)
          })
          .catch(() => {})
    }
    node.addEventListener('pointerenter', start, { once: true })
    return () => {
      disposed = true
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
        src="/pele-1100.webp"
        srcSet="/pele-640.webp 640w, /pele-1100.webp 1100w"
        sizes="(max-width: 740px) 91vw, 46vw"
        alt="Retrato editorial em luz natural"
      />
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
  const ready = Boolean(site)
  useEffect(() => {
    if (
      ready &&
      (location.pathname === '/agendar' || location.hash === '#agenda')
    )
      document.getElementById('agenda')?.scrollIntoView()
  }, [ready])
  return (
    <div className="studio" id="inicio">
      <Metadata site={site} />
      <header className="wrap top">
        <a href="#inicio" className="brand">
          <img src="/flor.svg" width="44" height="44" alt="" />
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
                'Um espaço para cuidar de você, com tratamentos que respeitam a sua pele e realçam sua beleza natural.'}
            </p>
            <a className="cta" href="#agenda">
              <CalendarDays size={19} /> Agendar meu horário{' '}
              <ArrowUpRight size={19} />
            </a>
            {services.length > 0 && (
              <a className="explore" href="#servicos">
                <ArrowDown size={16} /> Conheça os procedimentos
              </a>
            )}
          </div>
          <Jewel />
        </section>
        {services.length > 0 && (
          <section className="wrap section" id="servicos">
            <p className="eyebrow">Cuidados</p>
            <h2>Procedimentos</h2>
            {services.map((s) => (
              <a
                key={s.id}
                className="service"
                href="#agenda"
                onClick={() => choose(s.id)}
              >
                <div>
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
            {site.gallery.map((item) => (
              <img
                key={item.src}
                src={item.src}
                alt={item.alt}
                loading="lazy"
              />
            ))}
          </section>
        )}
        <section id="agenda">
          <div className="wrap section">
            <p className="eyebrow">Agenda</p>
            <h2>Escolha seu horário</h2>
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
            {contact && (
              <a href={contact} className="explore">
                Falar pelo WhatsApp <ArrowUpRight size={16} />
              </a>
            )}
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
