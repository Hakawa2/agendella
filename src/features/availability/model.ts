import { z } from 'zod'

export const serviceSchema = z
  .object({
    id: z.uuid().optional(),
    version: z.number().optional(),
    name: z.string().trim().min(1).max(120),
    description: z.string().max(2000),
    duration_minutes: z.int().min(1).max(1440),
    buffer_minutes: z.int().min(0).max(1440),
    category: z.enum(['facial', 'corporal']).nullable().optional(),
    package_price_cents: z.int().positive().max(2147483647).nullable().optional(),
    price_cents: z.int().min(0).max(2147483647).nullable(),
    image_id: z.uuid().nullable(),
    show_price: z.boolean(),
    active: z.boolean(),
    position: z.int().min(0),
  })
  .refine((s) => !s.show_price || s.price_cents !== null, {
    path: ['price_cents'],
    message: 'Informe o preço ou desmarque sua exibição.',
  })
export type Service = z.infer<typeof serviceSchema>
export const defaults: Service = {
  name: '',
  description: '',
  duration_minutes: 60,
  buffer_minutes: 0,
  price_cents: null,
  category: null,
  package_price_cents: null,
  image_id: null,
  show_price: false,
  active: true,
  position: 0,
}
export type Interval = { opens: string; closes: string }
export type Shift = Interval & { weekday: number | null; day: string | null }
export type ScheduleData = {
  rules: {
    version: number
    timezone: string
    step_minutes: number
    booking_notice: number
    change_notice: number
    pending_hours: number | null
    scarcity_days: number
  }
  shifts: Shift[]
  periods: { first_day: string; last_day: string }[]
  exceptions: string[]
  blocks: (Interval & { day: string; reason: string })[]
}
export type Snapshot = ScheduleData & { services: Service[] }
export const weekdays = [
  'Domingo',
  'Segunda',
  'Terça',
  'Quarta',
  'Quinta',
  'Sexta',
  'Sábado',
]
export function explain(error: { message: string; code?: string }) {
  if (error.message.includes('BOOKING_CONFLICT'))
    return (
      'Há uma reserva em ' +
      new Date(error.message.split('BOOKING_CONFLICT ')[1]!).toLocaleString(
        'pt-BR',
        { timeZone: 'America/Sao_Paulo' },
      ) +
      ' (Brasília). Mantenha esse intervalo livre.'
    )
  if (error.message.includes('STALE_VERSION'))
    return 'Outra sessão alterou os dados. Recarregue antes de tentar de novo.'
  if (error.code === '23P01')
    return 'Existem horários ou períodos sobrepostos. Revise antes de salvar.'
  return 'Não foi possível salvar. Confira os campos e tente novamente.'
}
