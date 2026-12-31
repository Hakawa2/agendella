import { useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Pencil } from 'lucide-react'
import { Loading } from '@/app/Loading'
import { useApp } from '@/app/providers'
import { weekdays } from '@/features/availability/model'
import { when } from '@/features/booking/Receipt'

type Fixed = { id: string; name: string; weekday: number; opens: string; closes: string }
type Visit = { id: string; name: string; service: string; start: string; status: string }
type Schedule = { fixed: Fixed[]; visits: Visit[]; timezone: string }

export function Clients() {
  const { db } = useApp()
  const [search, filter] = useState('')
  const [editing, edit] = useState<Fixed>()
  const query = useQuery({
    queryKey: ['client_schedule'],
    refetchInterval: 60000,
    queryFn: async ({ signal }) => {
      const { data, error } = await db.rpc('client_schedule').abortSignal(signal)
      if (error) throw error
      return data as unknown as Schedule
    },
  })
  const rename = useMutation({
    mutationFn: async ({ row, name }: { row: Fixed; name: string }) => {
      const { data, error } = await db.rpc('rename_fixed_client', {
        target: row.id, previous_name: row.name, new_name: name,
      })
      if (error || !data) throw Error('Falha ao salvar')
    },
    onSuccess: async () => {
      await query.refetch()
      edit(undefined)
    },
  })
  if (query.isPending) return <Loading label="Consultando clientes" variant="panel" />
  if (query.isError) return <button onClick={() => query.refetch()}>Falha ao carregar. Tentar novamente</button>
  const matches = ({ name }: Fixed | Visit) => name.toLowerCase().includes(search.trim().toLowerCase())
  const fixed = query.data.fixed.filter(matches)
  const visits = query.data.visits.filter(matches)
  return (
    <div className="schedule grid gap-4">
      <section className="panel">
        <label>Buscar cliente
          <input type="search" value={search} onChange={e => filter(e.target.value)} disabled={!!editing} />
        </label>
        <h2>Horários fixos <span className="countTag">{fixed.length}</span></h2>
        <small>Estes horários ficam reservados toda semana. Use o lápis para identificar cada cliente.</small>
        {!fixed.length && <p>Nenhum horário fixo encontrado.</p>}
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {weekdays.map((day, i) => {
            const rows = fixed.filter(r => r.weekday === i)
            return rows.length > 0 && (
              <div key={day} className="min-w-0">
                <h3 className="mb-2">{day}</h3>
                {rows.map(row => (
                  <div key={row.id} className="border-t py-2">
                    <small>{row.opens.slice(0,5)} – {row.closes.slice(0,5)}</small>
                    {editing?.id === row.id ? (
                      <form onSubmit={e => {
                        e.preventDefault()
                        const name = String(new FormData(e.currentTarget).get('name')).trim()
                        if (name && !rename.isPending) rename.mutate({ row: editing, name })
                      }}>
                        <label>Nome da cliente
                          <input name="name" defaultValue={editing.name} maxLength={100} required pattern=".*\S.*" disabled={rename.isPending} />
                        </label>
                        {rename.isError && <p role="alert">Não foi possível salvar. Atualize a lista e tente de novo.</p>}
                        <div className="pair">
                          <button type="button" disabled={rename.isPending} onClick={() => edit(undefined)}>Cancelar</button>
                          <button className="primary" disabled={rename.isPending}>
                            {rename.isPending ? <Loading label="Salvando" /> : 'Salvar'}
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div className="flex items-center justify-between gap-2">
                        <span className="wrap-anywhere">{row.name}</span>
                        <button disabled={!!editing} aria-label={'Editar nome · ' + day + ' ' + row.opens.slice(0,5)}
                          onClick={() => { rename.reset(); edit(row) }}><Pencil /></button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )
          })}
        </div>
      </section>
      <section className="panel">
        <h2>Agendamentos avulsos</h2>
        {!visits.length && <p>Nenhum agendamento ativo encontrado.</p>}
        {visits.map(v => (
          <div className="border-t pt-3 wrap-anywhere" key={v.id}>
            <h3>{v.name}</h3>
            <p>{v.service} · {when(v.start, query.data.timezone)}</p>
            <small>{v.status === 'pending' ? 'Pendente' : 'Confirmado'}</small>
          </div>
        ))}
      </section>
    </div>
  )
}
