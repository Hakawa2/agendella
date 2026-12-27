const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export function formatPrice(cents?: number | null) {
  return cents == null ? '' : brl.format(cents / 100)
}

export function localTime(instant: Date, timeZone = 'America/Sao_Paulo') {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', timeZoneName: 'longOffset',
  }).formatToParts(instant)
  const { year, month, day, hour, minute, timeZoneName } = Object.fromEntries(
    parts.map(({ type, value }) => [type, value]),
  )
  return { date: [year, month, day].join('-'), time: hour + ':' + minute,
    offset: timeZoneName?.replace('GMT', '') || '+00:00' }
}
