import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import { z } from 'zod'

const config = JSON.parse(await readFile('dist/installation.json', 'utf8'))
const { VITE_SUPABASE_URL: supabaseUrl, VITE_SUPABASE_PUBLISHABLE_KEY: publishableKey } = process.env
if (!z.string().regex(/^https:\/\/[a-z0-9-]+\.supabase\.co$/).safeParse(supabaseUrl).success ||
    !z.string().regex(/^sb_publishable_[a-zA-Z0-9_-]+$/).safeParse(publishableKey).success) {
  throw Error('Confira as variáveis públicas VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY.')
}
await writeFile('dist/installation.json', JSON.stringify({ hero: config.hero, catalog: config.catalog, supabaseUrl, publishableKey }))

// Pages não interpreta _redirects. Cada rota precisa de um documento próprio.
for (const route of ['agendar', 'reserva', 'login', 'admin']) {
  await mkdir('dist/' + route, { recursive: true })
  await copyFile('dist/index.html', 'dist/' + route + '/index.html')
}
