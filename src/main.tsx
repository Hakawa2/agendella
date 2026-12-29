import { currentPath, routePath } from '@/app/paths'
import '@/styles/globals.css'

const path = currentPath()
if (
  (path === '/' && !new URLSearchParams(location.search).has('code')) ||
  path === '/agendar'
) {
  void import('./public/Home')
} else {
  const robots = document.createElement('meta')
  robots.name = 'robots'
  robots.content = 'noindex,nofollow'
  document.head.append(robots)
  if (path === '/reserva') {
    const token = new URLSearchParams(location.hash.slice(1)).get('token')
    history.replaceState(null, '', routePath('reserva'))
    void import('./public/Manage').then((m) => m.mount(token))
  } else void import('./app/admin')
}
