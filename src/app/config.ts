import { sitePath } from '@/app/paths'
import { z } from 'zod'

// Only allow public media packaged with this installation.
const asset = z
  .string()
  .regex(/^\/[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*\.[a-zA-Z0-9]+$/)
  .transform(sitePath)
const frame = z.object({
  poster: asset.optional(),
  video: asset.optional(),
  focus: z
    .tuple([z.number().min(0).max(100), z.number().min(0).max(100)])
    .optional(),
})
const highlight = z.object({
  id: z.string().min(1),
  icon: z
    .enum(['waves', 'ribbon', 'drop', 'sphere', 'branch', 'neutral'])
    .catch('neutral'),
})
const hero = z.object({
  cuts: z.array(z.number().positive()).optional().catch(undefined),
  highlights: z.array(highlight).optional().catch(undefined),
  desktop: frame.optional().catch(undefined),
  mobile: frame.optional().catch(undefined),
})

const schema = z
  .object({
    catalog: z.record(z.uuid(), z.object({
      category: z.enum(['facial', 'corporal']),
      packagePrice: z.int().positive().optional(),
    })).optional().catch(undefined),
    hero: hero.optional().catch(undefined),
    supabaseUrl: z.string().regex(/^https:\/\/[a-z0-9-]+\.supabase\.co$/),
    publishableKey: z.string().regex(/^sb_publishable_[a-zA-Z0-9_-]+$/),
  })
  .strict()

export type Installation = z.infer<typeof schema>

export async function loadConfig(): Promise<Installation> {
  const response = await fetch(sitePath('installation.json'), {
    cache: 'no-store',
    signal: AbortSignal.timeout(10000),
  })
  if (!response.ok) throw new Error('Configuração indisponível')
  const raw = await response.json()
  if (
    import.meta.env.DEV &&
    raw?.supabaseUrl === '' &&
    raw?.publishableKey === ''
  ) {
    return schema.parse({
      hero: raw.hero,
      catalog: raw.catalog,
      supabaseUrl: import.meta.env.VITE_SUPABASE_URL,
      publishableKey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
    })
  }
  return schema.parse(raw)
}
