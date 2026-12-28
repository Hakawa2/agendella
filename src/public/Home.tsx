import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Landing } from './Landing'
import './landing.css'
import './motion.css'

const client = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, refetchOnWindowFocus: true, refetchInterval: 60000 },
  },
})
createRoot(document.getElementById('root')!).render(
  <QueryClientProvider client={client}>
    <Landing />
  </QueryClientProvider>,
)
