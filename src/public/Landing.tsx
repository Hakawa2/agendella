import { currentPath, routePath, sitePath } from '@/app/paths'
import { Results } from './Results'
import { style } from '@/lib/theme'
import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { Metadata } from '@/app/Metadata'
import { formatPrice, localTime } from '@/lib/format'
import { whatsapp } from '@/lib/whatsapp'
import { call, type Site } from './api'
import { AvailabilityBanner } from './AvailabilityBanner'
import { Picker } from '@/features/booking/Picker'
import { Hero } from './Hero'
import { TouchStudy } from './TouchStudy'

export function Landing() {
  const [open, toggle] = useState(false)
  const [chosen, setChosen] = useState(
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
  const [removed, setRemoved] = useState(false)
  if (site && chosen && !service) {
    setChosen('')
    setRemoved(true)
  }
  function choose(id: string) {
    setRemoved(false)
    setChosen(id)
  }
  const month =
    selectedMonth ||
    localTime(new Date(), site?.timezone).date.slice(0, 7) + '-01'
  const feature = site?.gallery.find((i) => i.featured)
  const ready = Boolean(site)
  useEffect(() => {
    if (!ready) return
    const anchor = location.hash.slice(1)
    if (['agenda', 'servicos', 'resultados'].includes(anchor)) {
      document.getElementById(anchor)?.scrollIntoView()
    } else if (currentPath() === '/agendar') {
      document.getElementById('agenda')?.scrollIntoView()
    }
  }, [ready])
  return (
    <div className="studio" id="inicio" style={style(site?.tokens)}>
      <Metadata site={site} />
      <header className="wrap top">
        <a href="#inicio" className="brand">
          <img
            src={site?.logo || sitePath('flor.svg')}
            onError={(e) => {
              e.currentTarget.src = sitePath('flor.svg')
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
        <Hero site={site} onBook={choose} />
        <TouchStudy services={services} onBook={choose} />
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
        <section id="agenda" tabIndex={-1}>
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
              {removed && (
                <p role="alert">
                  Este procedimento saiu do catálogo. Escolha outro atendimento.
                </p>
              )}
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
                  key={service?.id}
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
        <a href={routePath('login')}>Área profissional</a>
      </footer>
    </div>
  )
}
