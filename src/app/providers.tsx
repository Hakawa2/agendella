import { Loading } from '@/app/Loading'
import type { Database } from '@/lib/database.types'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { Session, SupabaseClient } from '@supabase/supabase-js'

const Context = createContext<{ db: SupabaseClient<Database>; session: Session | null } | null>(null)

export function useApp() {
  const value = useContext(Context)
  if (!value) throw new Error('Provedor ausente')
  return value
}

function Cache({ children }: { children: ReactNode }) {
  const [client] = useState(() => new QueryClient())
  useEffect(() => () => client.clear(), [client])
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>
}

export function Providers({ db, children }: { db: SupabaseClient<Database>; children: ReactNode }) {
  const [auth, setAuth] = useState<{ session: Session | null; epoch: number }>()
  useEffect(() => {
    const { data } = db.auth.onAuthStateChange((event, session) => {
      setAuth(old => ({
        session,
        epoch: (old?.epoch ?? 0) + Number(event === 'SIGNED_OUT' || old?.session?.user.id !== session?.user.id),
      }))
    })
    return () => data.subscription.unsubscribe()
  }, [db])
  if (!auth) return <Loading label="Carregando sessão" variant="page" />
  return <Context.Provider value={{ db, session: auth.session }}>
    <Cache key={auth.epoch}>{children}</Cache>
  </Context.Provider>
}
