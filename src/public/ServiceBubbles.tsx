import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import {
  Waves,
  Infinity as Ribbon,
  Droplet,
  Orbit,
  Sprout,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  X,
  ArrowUpRight,
} from 'lucide-react'
import { formatPrice } from '@/lib/format'
import type { heroHighlights } from './Hero'
import type { Service } from './api'

const icons = {
  waves: Waves,
  ribbon: Ribbon,
  drop: Droplet,
  sphere: Orbit,
  branch: Sprout,
  neutral: Sparkles,
}
type Props = {
  items: ReturnType<typeof heroHighlights>
  onBook: (id: string) => void
}
function subscribe(refresh: () => void) {
  window.addEventListener('resize', refresh)
  return () => window.removeEventListener('resize', refresh)
}
function capacity() {
  return window.matchMedia('(min-width: 72em)').matches
    ? 5
    : window.matchMedia('(min-width: 24em)').matches
      ? 2
      : 1
}
export function ServiceBubbles({ items, onBook }: Props) {
  const size = useSyncExternalStore(subscribe, capacity)
  const [index, move] = useState(0)
  const [detail, show] = useState('')
  const touch = useRef<{ x: number; y: number } | null>(null)
  const group = useRef<HTMLDivElement>(null)
  const current = items.find((item) => item.service.id === detail)
  const pages = Math.ceil(items.length / size)
  const page = Math.min(Math.floor(index / size), Math.max(0, pages - 1))
  const first = page * size
  const visible = items.slice(first, first + size)
  function turn(delta: number) {
    move(((page + delta + pages) % pages) * size)
  }
  if (!items.length && !detail) return null
  return (
    <div
      className="highlights"
      role="group"
      aria-label="Procedimentos em destaque"
      onKeyDown={(event) => {
        if (
          pages < 2 ||
          !['ArrowLeft', 'ArrowRight'].includes(event.key) ||
          detail
        )
          return
        event.preventDefault()
        turn(event.key === 'ArrowRight' ? 1 : -1)
        requestAnimationFrame(() =>
          group.current
            ?.querySelector('button')
            ?.focus({ preventScroll: true }),
        )
      }}
    >
      {items.length > 0 && (
        <>
          <div className="glassLayer" aria-hidden="true">
            <svg className="thread" width="100%" height="100%">
              <defs>
                <linearGradient id="filament">
                  <stop stopColor="#fff1c1" />
                  <stop offset=".5" stopColor="#c18836" />
                  <stop offset="1" stopColor="#ffecad" />
                </linearGradient>
              </defs>
              <path fill="none" stroke="url(#filament)" strokeWidth="1.5" />
            </svg>
          </div>
          <div
            className="capsules"
            ref={group}
            onTouchStart={(e) => {
              const t = e.touches[0]
              touch.current =
                t && e.touches.length === 1
                  ? { x: t.clientX, y: t.clientY }
                  : null
            }}
            onTouchCancel={() => {
              touch.current = null
            }}
            onTouchEnd={(e) => {
              const t = e.changedTouches[0],
                start = touch.current
              touch.current = null
              if (!start || !t || pages < 2) return
              const dx = t.clientX - start.x
              if (
                Math.abs(dx) > 40 &&
                Math.abs(dx) > Math.abs(t.clientY - start.y) * 1.5
              )
                turn(dx < 0 ? 1 : -1)
            }}
          >
            {visible.map(({ service, icon }) => {
              const Icon = icons[icon]
              return (
                <button
                  key={service.id}
                  type="button"
                  className="capsule"
                  data-icon={icon}
                  aria-haspopup="dialog"
                  onClick={() => show(service.id)}
                >
                  <Icon aria-hidden="true" strokeWidth={1.5} />
                  <span>{service.name}</span>
                </button>
              )
            })}
          </div>
          {pages > 1 && (
            <div className="capsuleNav">
              <button
                type="button"
                aria-label="Destaques anteriores"
                onClick={() => turn(-1)}
              >
                <ChevronLeft />
              </button>
              <span aria-live="polite" aria-atomic="true">
                <span className="sr-only">
                  Página {page + 1} de {pages}
                </span>
                {Array.from({ length: pages }, (_, i) => (
                  <i key={i} className={i === page ? 'active' : ''} />
                ))}
              </span>
              <button
                type="button"
                aria-label="Próximos destaques"
                onClick={() => turn(1)}
              >
                <ChevronRight />
              </button>
            </div>
          )}
        </>
      )}
      {detail && (
        <Details
          service={current?.service}
          close={() => show('')}
          onBook={onBook}
        />
      )}
    </div>
  )
}
function Details({
  service,
  close,
  onBook,
}: {
  service?: Service
  close: () => void
  onBook: Props['onBook']
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = dialog.current
    if (!el) return
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={dialog}
      className="treatment"
      aria-labelledby="treatment-name"
      onClose={close}
    >
      <div className="modalHeading">
        <h2 id="treatment-name">
          {service?.name || 'Procedimento indisponível'}
        </h2>
        <button
          type="button"
          aria-label="Fechar detalhes"
          onClick={() => dialog.current?.close()}
        >
          <X />
        </button>
      </div>
      {service ? (
        <>
          <p>{service.description}</p>
          <p>
            {service.duration} min
            {service.price != null && ' · ' + formatPrice(service.price)}
          </p>
          <a
            className="cta"
            href="#agenda"
            onClick={() => {
              onBook(service.id)
              dialog.current?.close()
            }}
          >
            Agendar este serviço <ArrowUpRight />
          </a>
        </>
      ) : (
        <p role="alert">
          Este procedimento saiu do catálogo. Escolha outro atendimento.
        </p>
      )}
    </dialog>
  )
}
