import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@/styles/globals.css'

const root = document.getElementById('root')
if (!root) throw new Error('Elemento raiz ausente.')

createRoot(root).render(
  <StrictMode>
    <main className="p-page">
      <h1 className="font-display text-3xl text-primary">Agendella</h1>
    </main>
  </StrictMode>,
)
