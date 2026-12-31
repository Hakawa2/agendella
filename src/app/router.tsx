import { Loading } from '@/app/Loading'
import { currentPath, routePath, sitePath } from '@/app/paths'
import { createBrowserRouter, Outlet } from 'react-router'

function Failure() {
  return <main className="p-page">
    <p role="alert">Não foi possível abrir esta página.</p>
    <button className="min-h-12 underline" onClick={() => location.reload()}>Tentar novamente</button>
    <a className="block underline" href={sitePath()}>Voltar ao início</a>
  </main>
}

// Auth pode devolver o código PKCE à raiz configurada como Site URL.
const callback = new URL(location.href)
if (currentPath() === '/' && callback.searchParams.has('code')) {
  callback.pathname = routePath('login')
  callback.searchParams.set('reset', '1')
  history.replaceState(null, '', callback)
}

export const router = createBrowserRouter([{
  path: '/',
  Component: Outlet,
  ErrorBoundary: Failure,
  HydrateFallback: () => <Loading label="Carregando" variant="page" />,
  children: [
    { index: true, Component: () => <a href={sitePath()}>Agendella</a> },
    { path: 'login', lazy: () => import('@/features/auth/Session') },
    { path: 'admin/*', lazy: () => import('@/admin/Shell') },
  ],
}], { basename: import.meta.env.BASE_URL })
