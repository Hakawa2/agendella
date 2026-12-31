import { Loading } from '@/app/Loading'
import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useApp } from '@/app/providers'
import { Theme, type Brand } from '@/features/branding/Theme'
import { cleanup, sweep, upload } from '@/features/gallery/upload'
import { useRequestKey } from '@/features/availability/useRequestKey'
import type { Json } from '@/lib/database.types'

type Item = {
  id: string
  kind: string
  first_id: string
  second_id: string | null
  alt: string
  version: number
  position: number
  featured: boolean
  visible: boolean
  revoked: boolean
  consent: string
  service_id: string | null
}
type Studio = { items: Item[]; brand: Brand; removed?: string[] }
const kinds: Record<string, string> = {
  portrait: 'Retrato',
  logo: 'Logo',
  portfolio: 'Portfólio',
  pair: 'Antes e depois',
  service: 'Foto do serviço',
}
export function Gallery({ service }: { service?: string }) {
  const { db } = useApp()
  const client = useQueryClient()
  const [kind, select] = useState(service ? 'service' : 'portfolio')
  const [busy, wait] = useState(false)
  const [notice, notify] = useState('')
  const request = useRequestKey()
  const q = useQuery({
    queryKey: ['studio'],
    queryFn: async () => {
      const { data, error } = await db.rpc('studio_snapshot')
      if (error) throw error
      return data as unknown as Studio
    },
  })
  const studio = q.data
  if (!studio)
    return q.isPending ? (
      <Loading label="Carregando marca" variant="panel" />
    ) : (
      <button onClick={() => q.refetch()}>
        Falha ao consultar. Tentar novamente
      </button>
    )
  const items = studio.items.filter((i) =>
    service ? i.service_id === service : !i.service_id,
  )
  async function run(fn: () => Promise<void>) {
    if (busy) return
    wait(true)
    notify('')
    try {
      await fn()
      notify('Alterações salvas.')
    } catch {
      notify('Confira os dados, a conexão e a versão atual antes de repetir.')
    } finally {
      wait(false)
      void client.invalidateQueries({ queryKey: ['studio'] })
    }
  }
  async function save(payload: Json, brand = false) {
    const { data, error } = await db.rpc(
      brand ? 'save_brand' : 'gallery_action',
      { payload, request_id: request.forPayload(payload) },
    )
    if (error) throw error
    request.clear()
    const snapshot = data as unknown as Studio
    client.setQueryData(['studio'], snapshot)
    await cleanup(db, snapshot.removed || [])
  }
  const existing = items.find(
    (i) => i.kind === kind && ['portrait', 'logo', 'service'].includes(kind),
  )
  return (
    <div className="schedule grid min-w-0 gap-4">
      {busy && <Loading label="Salvando alterações" />}
      {notice && <p role="status">{notice}</p>}
      {!service && (
        <Theme
          key={studio.brand.version}
          brand={studio.brand}
          busy={busy}
          save={(b) => run(() => save(b))}
        />
      )}
      <section className="panel">
        <h2>{service ? 'Foto do serviço' : 'Imagens'}</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            const form = e.currentTarget,
              fields = new FormData(form)
            void run(async () => {
              const ids: string[] = []
              try {
                for (const field of kind === 'pair'
                  ? ['first', 'second']
                  : ['first']) {
                  const id = crypto.randomUUID()
                  ids.push(id)
                  await upload(db, fields.get(field) as File, id)
                }
                await save({
                  action: 'upload',
                  kind,
                  id: existing?.id,
                  version: existing?.version,
                  first_id: ids[0],
                  second_id: ids[1],
                  service_id: service,
                  authorized: fields.has('authorized'),
                  alt: String(fields.get('alt')),
                  position: items.length,
                })
                form.reset()
              } catch (e) {
                await cleanup(db, ids)
                throw e
              }
            })
          }}
        >
          {!service && (
            <label>
              Uso
              <select value={kind} onChange={(e) => select(e.target.value)}>
                {Object.entries(kinds)
                  .filter(([k]) => k !== 'service')
                  .map(([k, label]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
              </select>
            </label>
          )}
          <small>
            JPEG, PNG ou WebP de até 12 MB por foto. Evite nomes de pacientes.
          </small>
          <label>
            {kind === 'pair' ? 'Antes' : 'Imagem'}
            <input
              required
              type="file"
              accept="image/jpeg,image/png,image/webp"
              name="first"
            />
          </label>
          {kind === 'pair' && (
            <label>
              Depois
              <input
                required
                type="file"
                accept="image/jpeg,image/png,image/webp"
                name="second"
              />
            </label>
          )}
          <label>
            Descrição acessível
            <input required name="alt" minLength={2} maxLength={160} />
          </label>
          <label>
            <input required type="checkbox" name="authorized" />
            Tenho autorização para publicar estas imagens.
          </label>
          <button className="primary" disabled={busy}>
            {existing ? 'Substituir e publicar' : 'Publicar'}
          </button>
        </form>
        {items.map((i) => {
          const act = (action: string, position?: number) =>
            run(() => save({ action, id: i.id, version: i.version, position }))
          return (
            <article
              key={i.id + ':' + i.version}
              className="grid gap-2 border-t pt-3 break-words"
            >
              <h3>
                {kinds[i.kind]} · {i.alt}
              </h3>
              <small>
                {i.revoked
                  ? 'Autorização revogada'
                  : (i.visible ? 'Publicada' : 'Oculta') +
                    ' · autorização registrada em ' +
                    new Date(i.consent).toLocaleDateString('pt-BR')}
              </small>
              <div className="flex flex-wrap gap-2">
                {!i.revoked && (
                  <>
                    <button
                      disabled={busy}
                      onClick={() => act(i.visible ? 'hide' : 'show')}
                    >
                      {i.visible ? 'Ocultar' : 'Exibir'}
                    </button>
                    {i.kind === 'pair' && (
                      <button
                        disabled={busy}
                        onClick={() =>
                          act(i.featured ? 'unfeature' : 'feature')
                        }
                      >
                        {i.featured ? 'Retirar destaque' : 'Destacar'}
                      </button>
                    )}
                    <button
                      disabled={busy}
                      onClick={() =>
                        confirm('Revogar a autorização e retirar da página?') &&
                        act('revoke')
                      }
                    >
                      Revogar
                    </button>
                  </>
                )}
                <button
                  disabled={busy}
                  onClick={() =>
                    confirm('Excluir as imagens definitivamente?') &&
                    act('remove')
                  }
                >
                  Excluir
                </button>
              </div>
              {['portfolio', 'pair'].includes(i.kind) && (
                <form
                  className="pair"
                  onSubmit={(e) => {
                    e.preventDefault()
                    void act(
                      'order',
                      Number(new FormData(e.currentTarget).get('position')),
                    )
                  }}
                >
                  <label>
                    Ordem
                    <input
                      name="position"
                      type="number"
                      min="0"
                      required
                      defaultValue={i.position}
                    />
                  </label>
                  <button disabled={busy}>Reordenar</button>
                </form>
              )}
            </article>
          )
        })}
        {!service && (
          <button disabled={busy} onClick={() => run(() => sweep(db))}>
            Limpar uploads incompletos há mais de 24 h
          </button>
        )}
      </section>
    </div>
  )
}
