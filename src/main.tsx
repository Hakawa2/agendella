import '@/styles/globals.css'

const path = location.pathname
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
  void import('./app/admin')
}
