import type { ScheduleData } from './model'
type RulesData = ScheduleData['rules']
export function Rules({
  value,
  change,
}: {
  value: RulesData
  change: (r: RulesData) => void
}) {
  return (
    <details>
      <summary>Regras de agendamento</summary>
      <div className="grid gap-3 pt-3">
        <label>
          Fuso horário
          <select
            value={value.timezone}
            onChange={(e) => change({ ...value, timezone: e.target.value })}
          >
            {[
              ...new Set([
                value.timezone,
                ...Intl.supportedValuesOf('timeZone'),
              ]),
            ].map((z) => (
              <option key={z}>{z}</option>
            ))}
          </select>
        </label>
        {(
          [
            ['step_minutes', 'Inícios a cada (min)'],
            ['booking_notice', 'Antecedência para reservar (min)'],
            ['change_notice', 'Antecedência para cancelar ou remarcar (min)'],
            ['scarcity_days', 'Avisar quando restarem até (dias)'],
          ] as const
        ).map(([k, label]) => (
          <label key={k}>
            {label}
            <input
              type="number"
              required
              min={k === 'step_minutes' ? 1 : 0}
              max={k === 'step_minutes' ? 1440 : 2147483647}
              value={Number.isNaN(value[k]) ? '' : value[k]}
              onChange={(e) =>
                change({ ...value, [k]: e.target.valueAsNumber })
              }
            />
          </label>
        ))}
        <label>
          Validade da solicitação
          <select
            value={value.pending_hours ?? ''}
            onChange={(e) =>
              change({
                ...value,
                pending_hours: Number(e.target.value) || null,
              })
            }
          >
            {[6, 12, 24, 48].map((h) => (
              <option key={h} value={h}>
                {h} horas
              </option>
            ))}
            <option value="">Até o início</option>
          </select>
        </label>
      </div>
    </details>
  )
}
