import { sitePath } from '@/app/paths'
import { Stories } from './Stories'
import { Gallery } from './Gallery'
import { useState } from 'react'
import { Dashboard } from './Dashboard'
import { Schedule } from './Schedule'
import { Link, Navigate } from 'react-router'
import { useApp } from '@/app/providers'
import { AccountButton, useOwner } from '@/features/auth/Session'

export function Component() {
  const [settings, toggle] = useState('agenda')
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
        <a href={sitePath()} className="py-3 underline">
          Ver página pública
        </a>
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
      <div className="schedule mb-4 grid grid-cols-2 gap-2 rounded-xl bg-secondary p-1">
        <button
          aria-pressed={settings === 'agenda'}
          onClick={() => toggle('agenda')}
        >
          Atendimentos
        </button>
        <button
          aria-pressed={settings === 'settings'}
          onClick={() => toggle('settings')}
        >
          Configurar agenda
        </button>
        <button
          aria-pressed={settings === 'brand'}
          onClick={() => toggle('brand')}
        >
          Marca e fotos
        </button>
        <button
          aria-pressed={settings === 'stories'}
          onClick={() => toggle('stories')}
        >
          Stories
        </button>
      </div>
      <div hidden={settings !== 'agenda'}>
        <Dashboard />
      </div>
      {settings === 'settings' && <Schedule />}
      {settings === 'brand' && <Gallery />}
      {settings === 'stories' && <Stories />}
    </main>
  )
}
