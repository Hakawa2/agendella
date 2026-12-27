import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Navigate, Link } from 'react-router'
import { useApp } from '@/app/providers'

export function useOwner() {
  const { db, session } = useApp()
  return useQuery({
    queryKey: ['owner', session?.user.id],
    enabled: !!session,
    retry: false,
    queryFn: async ({ signal }) => {
      const { data, error } = await db.rpc('is_owner').abortSignal(signal)
      if (error) throw error
      return data === true
    },
  })
}

export function AccountButton() {
  const { db, session } = useApp()
  const [failed, setFailed] = useState(false)
  const [busy, setBusy] = useState(false)
  async function submit() {
    setBusy(true)
    setFailed(false)
    try {
      const { error } = session
        ? await db.auth.signOut({ scope: 'local' })
        : await db.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + '/login' } })
      if (error) throw error
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }
  return <>
    <button className="min-h-12 rounded-lg bg-primary px-5 text-primary-foreground disabled:opacity-60"
      disabled={busy} onClick={submit}>{session ? 'Sair' : 'Entrar com Google'}</button>
    {failed && <p role="alert">Não foi possível concluir. Tente novamente.</p>}
  </>
}

export function Component() {
  const { session } = useApp()
  const owner = useOwner()
  if (session && !owner.isError && owner.data) return <Navigate replace to="/admin" />
  return <main className="mx-auto grid min-h-dvh max-w-md content-center gap-5 p-page">
    <Link to="/" className="font-display text-2xl text-primary">Agendella</Link>
    <h1 className="text-2xl font-semibold">Área profissional</h1>
    {session ? owner.isPending ? <p role="status">Verificando acesso…</p>
      : owner.isError ? <button onClick={() => owner.refetch()}>Falha ao verificar. Tentar novamente</button>
      : <p role="alert">Esta conta não tem acesso ao painel.</p>
      : <p>Use a conta Google vinculada à sua agenda.</p>}
    <AccountButton />
  </main>
}
