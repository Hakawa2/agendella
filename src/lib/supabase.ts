import { createClient } from '@supabase/supabase-js'
import type { Installation } from '@/app/config'

export function connect({ supabaseUrl, publishableKey }: Installation) {
  return createClient(supabaseUrl, publishableKey, {
    auth: {
      flowType: 'pkce',
      storageKey: 'agendella-' + new URL(supabaseUrl).hostname,
      detectSessionInUrl: location.pathname === '/login',
    },
  })
}
