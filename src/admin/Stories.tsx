import { Loading } from '@/app/Loading'
import { routePath } from '@/app/paths'
import { useRef, useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useApp } from '@/app/providers'
import { Editor, type Period } from '@/features/stories/Editor'
import { render } from '@/features/stories/render'
import { call, type Site, type Day } from '@/public/api'
import { localTime } from '@/lib/format'
import { when } from '@/features/booking/Receipt'
import type { Snapshot } from '@/features/availability/model'

function Preview({ file }: { file: File }) {
  const img=useRef<HTMLImageElement>(null)
  useEffect(() => {
    const src = URL.createObjectURL(file)
    if(img.current)img.current.src=src
    return () => URL.revokeObjectURL(src)
  }, [file])
  return (
    <img
      ref={img}
      width="1080"
      height="1920"
      className="mx-auto max-w-xs rounded-lg"
      style={{ width: '100%' }}
      alt="Prévia da arte de agenda"
    />
  )
}

export function Stories() {
  const q = useQuery({
    queryKey: ['site'],
    queryFn: () => call<Site>('public_site'),
  })
  return (
    <section className="schedule">
      <div className="panel">
        <h2>Agenda para Stories</h2>
        {q.isPending ? (
          <Loading label="Consultando serviços" variant="panel" />
        ) : q.isError ? (
          <button onClick={() => q.refetch()}>
            Falha ao consultar. Tentar novamente
          </button>
        ) : !q.data.services.length ? (
          <p>Ative um serviço para começar.</p>
        ) : (
          <Composer site={q.data} />
        )}
      </div>
    </section>
  )
}
function Composer({ site }: { site: Site }) {
  const { db } = useApp()
  const today = localTime(new Date(), site.timezone).date
  const [period, change] = useState<Period>({
    id: site.services[0]!.id,
    start: today,
    count: 7,
  })
  const [files, replace] = useState<File[]>([])
  const [busy, wait] = useState(false)
  const [message, notify] = useState('')
  const [copy, show] = useState(false)
  const link =
    location.origin + routePath('agendar') + '?servico=' + encodeURIComponent(period.id)
  async function prepare(action: 'preview' | 'share' | 'download', index = 0) {
    if (busy) return
    wait(true)
    notify('')
    try {
      const { start: from, id: service_id, count } = period
      const to = new Date(Date.parse(from) + 86400000 * (count - 1))
        .toISOString()
        .slice(0, 10)
      const [fresh, schedule] = await Promise.all([
        call<Site>('public_site'),
        db.rpc('schedule_snapshot'),
      ])
      if (schedule.error) throw schedule.error
      const service = fresh.services.find((s) => s.id === service_id)
      if (!service) throw Error()
      const { days } = await call<{ days: Day[] }>('availability', {
        from,
        to,
        service_id,
      })
      if (days.length !== count) throw Error()
      const published = days.some((d) =>
        (schedule.data as unknown as Snapshot).periods.some(
          (p) => d.day >= p.first_day && d.day <= p.last_day,
        ),
      )
      if (!published) {
        replace([])
        notify('Agenda ainda não publicada nesse período.')
        return
      }
      const next = await render(
        fresh,
        service,
        days,
        when(new Date().toISOString(), fresh.timezone),
      )
      replace(next)
      notify('Arte atualizada. Adicione o link ao Story antes de publicar.')
      if (action === 'download') {
        const file = next[index]
        if (!file) {
          notify('A oferta mudou. Confira a nova paginação.')
          return
        }
        const a = document.createElement('a')
        a.download = file.name
        a.href = URL.createObjectURL(file)
        a.click()
        setTimeout(() => URL.revokeObjectURL(a.href), 30000)
      }
      if (action === 'share') {
        try {
          if (!navigator.canShare?.({ files: next })) throw Error()
          await navigator.share({ files: next })
        } catch (e) {
          notify(
            e instanceof Error && e.name === 'AbortError'
              ? 'Compartilhamento cancelado.'
              : 'Este navegador não compartilhou a arte. Baixe o PNG.',
          )
        }
      }
    } catch {
      replace([])
      notify('Não foi possível atualizar. Verifique a rede e o serviço.')
    } finally {
      wait(false)
    }
  }
  return (
    <>
      <Editor
        value={period}
        change={(p) => {
          change(p)
          replace([])
          notify('')
          show(false)
        }}
        site={site}
        busy={busy}
        today={today}
      />
      <button
        className="primary"
        disabled={busy || !period.start || period.start < today}
        onClick={() => prepare('preview')}
      >
        Gerar prévia
      </button>
      {busy && <Loading label="Preparando arte" />}
      <p role="status">{message}</p>
      {files.length > 0 && (
        <>
          <small>
            A imagem é estática. Reconsultamos os horários ao baixar ou
            compartilhar.
          </small>
          <button
            disabled={busy}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(link)
                notify('Link copiado.')
              } catch {
                show(true)
              }
            }}
          >
            Copiar link de agendamento
          </button>
          {copy && (
            <input
              aria-label="Link de agendamento"
              readOnly
              value={link}
              onFocus={(e) => e.target.select()}
            />
          )}
          {'share' in navigator && (
            <button
              className="primary"
              disabled={busy}
              onClick={() => prepare('share')}
            >
              Compartilhar artes
            </button>
          )}
          {files.map((file, i) => (
            <div key={file.name} className="grid gap-2">
              <Preview file={file} />
              <button disabled={busy} onClick={() => prepare('download', i)}>
                Baixar PNG {i + 1} de {files.length}
              </button>
            </div>
          ))}
        </>
      )}
    </>
  )
}
