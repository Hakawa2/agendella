import { Schedule } from './Schedule'
import { Link, Navigate } from 'react-router'
import { useApp } from '@/app/providers'
import { AccountButton, useOwner } from '@/features/auth/Session'

export function Component() {
  const { session } = useApp()
  const owner = useOwner()
  if (!session) return <Navigate replace to="/login" />
  if (owner.isPending) return <p role="status">Verificando acesso…</p>
  if (owner.isError || !owner.data) return <Navigate replace to="/login" />
  return (
    <main className="mx-auto max-w-2xl p-page">
      <nav
        aria-label="Painel"
        className="flex flex-wrap items-center justify-between gap-3"
      >
        <Link to="/" className="py-3 underline">
          Ver página pública
        </Link>
        <AccountButton />
      </nav>
      <header className="my-6 flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-sm text-primary">Super admin</p>
          <h1 className="font-display text-4xl">Minha agenda</h1>
        </div>
        <Link className="py-3 text-sm underline" to="/login?reset=1">
          Alterar senha
        </Link>
      </header>
      <Schedule />
    </main>
  )
}
