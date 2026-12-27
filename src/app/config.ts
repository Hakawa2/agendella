import { z } from 'zod'

const schema = z.object({
  supabaseUrl: z.string().regex(/^https:\/\/[a-z0-9-]+\.supabase\.co$/),
  publishableKey: z.string().regex(/^sb_publishable_[a-zA-Z0-9_-]+$/),
}).strict()

export type Installation = z.infer<typeof schema>

export async function loadConfig(): Promise<Installation> {
  const response = await fetch('/installation.json', { cache: 'no-store', signal: AbortSignal.timeout(10000) })
  if (!response.ok) throw new Error('Configuração indisponível')
  const raw = await response.json()
  if (import.meta.env.DEV && raw?.supabaseUrl === '' && raw?.publishableKey === '') {
    return schema.parse({
      supabaseUrl: import.meta.env.VITE_SUPABASE_URL,
      publishableKey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
    })
  }
  return schema.parse(raw)
}
