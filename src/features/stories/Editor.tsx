import type { Site } from '@/public/api'
export type Period = { id: string; start: string; count: number }
export function Editor({
  site,
  value,
  change,
  busy,
  today,
}: {
  site: Site
  value: Period
  change: (p: Period) => void
  busy: boolean
  today: string
}) {
  return (
    <fieldset disabled={busy} className="grid min-w-0 gap-4">
      <label>
        Procedimento
        <select
          value={value.id}
          onChange={(e) => change({ ...value, id: e.target.value })}
        >
          {site.services.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </label>
      <div className="pair">
        <label>
          Primeiro dia
          <input
            type="date"
            required
            min={today}
            value={value.start}
            onChange={(e) => change({ ...value, start: e.target.value })}
          />
        </label>
        <label>
          Período
          <select
            value={value.count}
            onChange={(e) =>
              change({ ...value, count: Number(e.target.value) })
            }
          >
            {[1, 2, 3, 4, 5, 6, 7].map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? 'dia' : 'dias'}
              </option>
            ))}
          </select>
        </label>
      </div>
    </fieldset>
  )
}
