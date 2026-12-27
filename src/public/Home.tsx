import { Link } from 'react-router'

export function Component() {
  return <main className="mx-auto max-w-4xl p-page">
    <header className="flex flex-wrap items-center justify-between gap-4">
      <h1 className="font-display text-3xl text-primary">Agendella</h1>
      <Link className="rounded-lg border border-input px-4 py-3 text-sm" to="/login">Área profissional</Link>
    </header>
  </main>
}
