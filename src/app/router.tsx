import { createBrowserRouter, Link, Outlet } from 'react-router'

function Failure() {
  return <main className="p-page">
    <p role="alert">Não foi possível abrir esta página.</p>
    <button className="min-h-12 underline" onClick={() => location.reload()}>Tentar novamente</button>
    <Link className="block underline" to="/">Voltar ao início</Link>
  </main>
}

// Auth pode devolver o código PKCE à raiz configurada como Site URL.
const callback = new URL(location.href)
if (callback.pathname === '/' && callback.searchParams.has('code')) {
  callback.pathname = '/login'
  callback.searchParams.set('reset', '1')
  history.replaceState(null, '', callback)
}

export const router = createBrowserRouter([{
  path: '/',
  Component: Outlet,
  ErrorBoundary: Failure,
  HydrateFallback: () => <p role="status">Carregando…</p>,
  children: [
    { index: true, Component: () => <a href="/">Agendella</a> },
    { path: 'login', lazy: () => import('@/features/auth/Session') },
    { path: 'admin/*', lazy: () => import('@/admin/Shell') },
  ],
}])
