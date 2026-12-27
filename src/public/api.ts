import type { Installation } from '@/app/config'

export type Service = {
  id: string
  name: string
  description: string
  duration: number
  price: number | null
}
export type Site = {
  name: string
  city: string | null
  contact: string | null
  presentation: string | null
  title: string | null
  description: string | null
  timezone: string
  pending_hours: number | null
  services: Service[]
  gallery: { src: string; alt: string }[]
}
export type Confirmation = {
  receipt: string
  name: string
  status: string
  start: string
  expires: string
  contact: string | null
  duration: number
}
export type Summary = {
  available_days: number
  published: boolean
  scarcity_days: number
  next_available_month: string | null
}
export type Day = { day: string; starts: string[] }

let installation: Promise<Installation> | undefined
export async function call<T>(
  rpc: string,
  body: object = {},
  key?: string,
  signal?: AbortSignal,
): Promise<T> {
  const config = await (installation ??= import('@/app/config')
    .then((m) => m.loadConfig())
    .catch((error) => {
      installation = undefined
      throw error
    }))
  const url =
    config.supabaseUrl + (key ? '/functions/v1/agenda' : '/rest/v1/rpc/' + rpc)
  const timeout = AbortSignal.timeout(12000)
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: config.publishableKey,
      ...(key ? { 'Idempotency-Key': key } : {}),
    },
    body: JSON.stringify(key ? { action: rpc, payload: body } : body),
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  })
  const data = await response.json()
  if (!response.ok) throw Error(data.error || 'UNAVAILABLE')
  return data
}
export function dateLabel(iso: string, options: Intl.DateTimeFormatOptions) {
  return new Date(iso + 'T12:00:00Z').toLocaleDateString('pt-BR', {
    ...options,
    timeZone: 'UTC',
  })
}
