import { createBrowserRouter, Link, Outlet } from 'react-router'

function Failure() {
  return <main className="p-page">
    <p role="alert">Não foi possível abrir esta página.</p>
    <button className="min-h-12 underline" onClick={() => location.reload()}>Tentar novamente</button>
    <Link className="block underline" to="/">Voltar ao início</Link>
  </main>
}

export const router = createBrowserRouter([{
  path: '/',
  Component: Outlet,
  ErrorBoundary: Failure,
  HydrateFallback: () => <p role="status">Carregando…</p>,
  children: [
    { index: true, lazy: () => import('@/public/Home') },
    { path: 'login', lazy: () => import('@/features/auth/Session') },
    { path: 'admin/*', lazy: () => import('@/admin/Shell') },
  ],
}])
