import { Link, Navigate } from 'react-router'
import { useApp } from '@/app/providers'
import { AccountButton, useOwner } from '@/features/auth/Session'

export function Component() {
  const { session } = useApp()
  const owner = useOwner()
  if (!session) return <Navigate replace to="/login" />
  if (owner.isPending) return <p role="status">Verificando acesso…</p>
  if (owner.isError || !owner.data) return <Navigate replace to="/login" />
  return <main className="mx-auto max-w-4xl p-page">
    <nav aria-label="Painel" className="flex flex-wrap items-center justify-between gap-3">
      <Link to="/" className="py-3 underline">Ver página pública</Link>
      <AccountButton />
    </nav>
    <p className="mt-6 text-sm text-primary">Super admin</p>
    <Link className="block py-3 underline" to="/login?reset=1">Alterar senha</Link>
    <h1 className="mt-6 font-display text-3xl">Painel profissional</h1>
  </main>
}
