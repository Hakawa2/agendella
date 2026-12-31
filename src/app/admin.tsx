import { Loading } from '@/app/Loading'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { loadConfig } from '@/app/config'
import { Providers } from '@/app/providers'
import { router } from '@/app/router'
import { RouterProvider } from 'react-router'

const root = createRoot(document.getElementById('root')!)
root.render(<Loading label="Carregando Agendella" variant="page" />)
loadConfig().then(async config => {
  const { connect } = await import('@/lib/supabase')
  const db = connect(config)
  root.render(<StrictMode><Providers db={db}><RouterProvider router={router} /></Providers></StrictMode>)
}).catch(() => root.render(
  <main className="p-page">
    <h1 className="font-display text-3xl">Agendella</h1>
    <p role="alert">Não foi possível iniciar. Confira a conexão, a URL e a chave pública em installation.json.</p>
    <button className="min-h-12 underline" onClick={() => location.reload()}>Tentar novamente</button>
  </main>,
))
