import {
  readFile,
  writeFile,
  cp,
  mkdir,
  rename,
  rm,
  mkdtemp,
} from 'node:fs/promises'
import { resolve } from 'node:path'
import { z } from 'zod'
const [config, slug, revision] = process.argv.slice(2)
if (
  !config ||
  !slug ||
  !revision ||
  !/^[a-z0-9][a-z0-9-]{0,46}$/.test(slug) ||
  !/^[0-9a-f]{40}$/.test(revision)
) {
  throw Error(
    'Informe JSON de configuração pública, nome da instalação e SHA completo.',
  )
}
const input = JSON.parse(await readFile(config, 'utf8'))
const parsed = z
  .object({
    supabaseUrl: z.string().regex(/^https:\/\/[a-z0-9-]+\.supabase\.co$/),
    publishableKey: z.string().regex(/^sb_publishable_[a-zA-Z0-9_-]+$/),
  })
  .strict()
  .safeParse(input)
if (!parsed.success)
  throw Error('Configuração pública inválida ou campos inesperados.')
const root = resolve('packages')
await mkdir(root, { recursive: true })
const stage = await mkdtemp(root + '/.build-')
try {
  for (const file of [
    'index.html',
    '_redirects',
    '_headers',
    'assets',
    'flor.svg',
    'pele-640.webp',
    'pele-1100.webp',
  ]) {
    await cp(resolve('dist', file), resolve(stage, file), {
      recursive: true,
      filter: (source) => !source.endsWith('.map') && !source.includes('/.'),
    })
  }
  await writeFile(stage + '/installation.json', JSON.stringify(parsed.data))
  await writeFile(stage + '/version.json', JSON.stringify({ revision }))
  await rename(stage, resolve(root, slug + '-' + revision.slice(0, 12)))
} finally {
  await rm(stage, { force: true, recursive: true })
}
