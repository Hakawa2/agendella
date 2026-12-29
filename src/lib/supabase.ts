import { currentPath } from '@/app/paths'
import type { Database } from './database.types'
import { createClient } from '@supabase/supabase-js'
import type { Installation } from '@/app/config'

export function connect({ supabaseUrl, publishableKey }: Installation) {
  return createClient<Database>(supabaseUrl, publishableKey, {
    auth: {
      flowType: 'pkce',
      storageKey: 'agendella-' + new URL(supabaseUrl).hostname,
      detectSessionInUrl: currentPath() === '/login',
    },
  })
}
