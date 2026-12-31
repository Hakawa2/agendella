const base = import.meta.env.BASE_URL

export function sitePath(path = '') {
  return base + path.replace(/^\//, '')
}

// Pages serve diretórios. Preserve os retornos de autenticação das demais instalações.
export function routePath(route: 'admin' | 'agendar' | 'login' | 'reserva') {
  return sitePath(route) + (import.meta.env.MODE === 'github-pages' ? '/' : '')
}

export function currentPath() {
  const path = location.pathname
  if (!path.startsWith(base)) return path
  return '/' + path.slice(base.length).replace(/\/$/, '')
}
