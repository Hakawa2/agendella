import { Loading } from '@/app/Loading'
import { useRequestKey } from '@/features/availability/useRequestKey'
import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { useApp } from '@/app/providers'
import { localTime } from '@/lib/format'
import { Rules } from './Rules'
import { explain, weekdays, type Interval, type ScheduleData } from './model'

function Remove({ label, run }: { label: string; run: () => void }) {
  return (
    <button type="button" aria-label={'Excluir ' + label} onClick={run}>
      <Trash2 />
    </button>
  )
}
function Times({
  value,
  change,
}: {
  value: Interval
  change: (v: Interval) => void
}) {
  return (
    <div className="pair grow">
      {(['opens', 'closes'] as const).map((k) => (
        <label key={k}>
          {k === 'opens' ? 'Início' : 'Fim'}
          <input
            type="time"
            required
            value={value[k]}
            onChange={(e) => change({ ...value, [k]: e.target.value })}
          />
        </label>
      ))}
    </div>
  )
}
export function Editor({
  initial,
  refresh,
}: {
  initial: ScheduleData
  refresh: () => Promise<unknown>
}) {
  const { db } = useApp()
  const requestKey = useRequestKey()
  const [data, set] = useState(initial)
  const [message, notify] = useState('')
  const [busy, wait] = useState(false)
  const { shifts, periods, blocks, exceptions, rules } = data
  const today = localTime(new Date(), rules.timezone).date
  function update(patch: Partial<ScheduleData>) {
    set({ ...data, ...patch })
    notify('')
  }
  function turns(weekday: number | null, day: string | null) {
    return (
      <>
        {shifts.map(
          (shift, i) =>
            shift.weekday === weekday &&
            shift.day === day && (
              <div className="flex items-end gap-1" key={i}>
                <Times
                  value={shift}
                  change={(v) =>
                    update({
                      shifts: shifts.map((s) =>
                        s === shift ? { ...s, ...v } : s,
                      ),
                    })
                  }
                />
                <Remove
                  label="turno"
                  run={() =>
                    update({ shifts: shifts.filter((s) => s !== shift) })
                  }
                />
              </div>
            ),
        )}
        <button
          type="button"
          onClick={() =>
            update({
              shifts: [
                ...shifts,
                { day, weekday, opens: '09:00', closes: '12:00' },
              ],
            })
          }
        >
          + Adicionar turno
        </button>
      </>
    )
  }
  async function save() {
    if ([...blocks, ...shifts].some((x) => x.opens >= x.closes))
      return notify('O fim precisa ser posterior ao início.')
    if (periods.some((x) => x.last_day < x.first_day))
      return notify('Confira a ordem das datas de publicação.')
    wait(true)
    try {
      const { error } = await db.rpc('save_schedule', {
        payload: data,
        request_id: requestKey.forPayload(data),
      })
      if (error) {
        notify(explain(error))
        return
      }
      requestKey.clear()
      await refresh()
    } finally {
      wait(false)
    }
  }
  return (
    <form
      className="panel"
      onSubmit={(e) => {
        e.preventDefault()
        void save()
      }}
      onInvalidCapture={(e) => {
        const node = e.target as HTMLElement
        const section = node.closest('details')
        if (section) section.open = true
      }}
    >
      <h2>Disponibilidade</h2>
      <fieldset disabled={busy} className="grid min-w-0 gap-3">
        <h3>Períodos publicados</h3>
        <small>
          Sem período, a agenda fica fechada. Adicione até 366 dias por período.
        </small>
        {periods.map((period, i) => (
          <div key={i} className="flex flex-wrap items-end gap-1">
            <div className="pair grow">
              {(['first_day', 'last_day'] as const).map((k) => (
                <label key={k}>
                  {k === 'first_day' ? 'De' : 'Até'}
                  <input
                    type="date"
                    required
                    value={period[k]}
                    onChange={(e) =>
                      update({
                        periods: periods.map((p) =>
                          p === period ? { ...p, [k]: e.target.value } : p,
                        ),
                      })
                    }
                  />
                </label>
              ))}
            </div>
            <Remove
              label="período"
              run={() =>
                update({ periods: periods.filter((p) => p !== period) })
              }
            />
          </div>
        ))}
        <button
          type="button"
          onClick={() =>
            update({
              periods: [...periods, { first_day: today, last_day: today }],
            })
          }
        >
          + Adicionar período
        </button>
        <h3>Semana padrão</h3>
        <small>Para uma pausa, separe o dia em dois turnos.</small>
        {[1, 2, 3, 4, 5, 6, 0].map((i) => (
          <details key={i}>
            <summary>
              {weekdays[i]}{' '}
              <small>
                {shifts
                  .filter((s) => s.weekday === i)
                  .map((s) => s.opens + '–' + s.closes)
                  .join(' · ') || 'Fechado'}
              </small>
            </summary>
            {turns(i, null)}
          </details>
        ))}
        <details>
          <summary>Exceções por data ({exceptions.length})</summary>
          <small>
            Substituem a semana padrão. Sem turno, o dia fica fechado.
          </small>
          {exceptions.map((day, i) => (
            <fieldset key={i} className="mt-4 min-w-0">
              <div className="flex items-end">
                <label className="grow">
                  Data
                  <input
                    type="date"
                    required
                    value={day}
                    onChange={(e) => {
                      const next = e.target.value
                      if (exceptions.includes(next))
                        return notify('Essa data já tem uma exceção.')
                      update({
                        exceptions: exceptions.map((d) =>
                          d === day ? next : d,
                        ),
                        shifts: shifts.map((s) =>
                          s.day === day ? { ...s, day: next } : s,
                        ),
                      })
                    }}
                  />
                </label>
                <Remove
                  label="exceção"
                  run={() =>
                    update({
                      exceptions: exceptions.filter((d) => d !== day),
                      shifts: shifts.filter((s) => s.day !== day),
                    })
                  }
                />
              </div>
              {turns(null, day)}
            </fieldset>
          ))}
          <button
            type="button"
            disabled={exceptions.includes('')}
            onClick={() => update({ exceptions: [...exceptions, ''] })}
          >
            + Adicionar exceção
          </button>
        </details>
        <details>
          <summary>Bloqueios ({blocks.length})</summary>
          {blocks.map((b, i) => (
            <fieldset key={i} className="mt-3 grid min-w-0 gap-2">
              <label>
                Data
                <input
                  type="date"
                  required
                  value={b.day}
                  onChange={(e) =>
                    update({
                      blocks: blocks.map((v) =>
                        v === b ? { ...v, day: e.target.value } : v,
                      ),
                    })
                  }
                />
              </label>
              <Times
                value={b}
                change={(range) =>
                  update({
                    blocks: blocks.map((v) =>
                      v === b ? { ...v, ...range } : v,
                    ),
                  })
                }
              />
              <div className="flex items-end">
                <label className="grow">
                  Motivo privado
                  <input
                    value={b.reason ?? ''}
                    onChange={(e) =>
                      update({
                        blocks: blocks.map((v) =>
                          v === b ? { ...v, reason: e.target.value } : v,
                        ),
                      })
                    }
                  />
                </label>
                <Remove
                  label="bloqueio"
                  run={() => update({ blocks: blocks.filter((v) => v !== b) })}
                />
              </div>
            </fieldset>
          ))}
          <button
            type="button"
            onClick={() =>
              update({
                blocks: [
                  ...blocks,
                  { day: today, opens: '10:00', closes: '11:00', reason: '' },
                ],
              })
            }
          >
            + Adicionar bloqueio
          </button>
        </details>
        <Rules value={rules} change={(rules) => update({ rules })} />
      </fieldset>
      {message && <p role="alert">{message}</p>}
      <button className="primary" disabled={busy}>
        {busy ? <Loading label="Salvando" /> : 'Salvar agenda'}
      </button>
    </form>
  )
}
