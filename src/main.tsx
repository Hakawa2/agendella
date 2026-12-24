import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

const root = document.getElementById('root')
if (!root) throw new Error('Elemento raiz ausente.')

createRoot(root).render(
  <StrictMode>
    <main>
      <h1>Agendella</h1>
    </main>
  </StrictMode>,
)
