import { Loading } from '@/app/Loading'
import { sitePath } from '@/app/paths'
import { Stories } from './Stories'
import { Gallery } from './Gallery'
import { useState } from 'react'
import { Dashboard } from './Dashboard'
import { Clients } from './Clients'
import { Schedule } from './Schedule'
import { Link, Navigate } from 'react-router'
import { useApp } from '@/app/providers'
import { AccountButton, useOwner } from '@/features/auth/Session'

import { Users, CalendarDays, CalendarCog, Images, Share2, ArrowUpRight, KeyRound } from 'lucide-react'
import { Tutorial } from './Tutorial'
import './panel.css'

const sections = [
  ['agenda', 'Atendimentos', CalendarDays],
  ['clients', 'Clientes', Users],
  ['settings', 'Configurar agenda', CalendarCog],
  ['brand', 'Marca e fotos', Images],
  ['stories', 'Stories', Share2],
] as const

export function Component() {
  const [settings, toggle] = useState('agenda')
  const [tab, setTab] = useState(0)
  const { session } = useApp()
  const owner = useOwner()
  if (!session) return <Navigate replace to="/login" />
  if (owner.isPending) return <Loading label="Verificando acesso" variant="page" />
  if (owner.isError || !owner.data) return <Navigate replace to="/login" />
  return (
    <main className="workspace">
      <div className="desk">
        <nav className="utility" aria-label="Conta">
          <a href={sitePath()} className="signature" aria-label="Site da Rhay Silva">
            <img src={sitePath('rhay-silva.svg')} alt="" width="170" height="45" />
          </a>
          <a href={sitePath()}>Ver site <ArrowUpRight size={15} /></a>
          <Link to="/login?reset=1" aria-label="Alterar senha">
            <KeyRound size={16} /><span>Alterar senha</span>
          </Link>
          <AccountButton />
        </nav>
        <header className="deskTitle">
          <div>
            <p className="deskLabel">Área profissional</p>
            <h1>Minha agenda</h1>
          </div>
          <Tutorial open={(section, target) => {
            setTab(target)
            toggle(section)
            requestAnimationFrame(() => document.getElementById('desk-content')?.focus())
          }} />
        </header>
        <nav className="deskTabs" aria-label="Painel">
          {sections.map(([key, label, Icon]) => (
            <button key={key} aria-pressed={settings === key} onClick={() => toggle(key)}>
              <Icon size={19} />{label}
            </button>
          ))}
        </nav>
        <div id="desk-content" tabIndex={-1}>
          <div hidden={settings !== 'agenda'}><Dashboard /></div>
          {settings === 'clients' && <Clients />}
          {settings === 'settings' && <Schedule tab={tab} setTab={setTab} />}
          {settings === 'brand' && <Gallery />}
          {settings === 'stories' && <Stories />}
        </div>
      </div>
    </main>
  )
}
