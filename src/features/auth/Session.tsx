import { Loading } from '@/app/Loading'
import { routePath, sitePath } from '@/app/paths'
import { useState, type FormEvent } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Navigate, Link, useSearchParams } from 'react-router'
import { useApp } from '@/app/providers'

export function useOwner() {
  const { db, session } = useApp()
  return useQuery({
    queryKey: ['owner', session?.user.id],
    enabled: !!session,
    retry: false,
    queryFn: async ({ signal }) => {
      const { data, error } = await db.rpc('is_owner').abortSignal(signal)
      if (error) throw error
      return data === true
    },
  })
}

const button = 'min-h-12 rounded-lg bg-primary px-5 text-primary-foreground disabled:opacity-60'
const input = 'mt-1 block min-h-12 w-full rounded-lg border border-input bg-card px-3'

export function AccountButton() {
  const { db } = useApp()
  const [leaving, setLeaving] = useState(false)
  const [failed, setFailed] = useState(false)
  return <>
    <button className={button} disabled={leaving} onClick={async () => {
      setLeaving(true)
      const { error } = await db.auth.signOut({ scope: 'local' })
      setLeaving(false)
      setFailed(!!error)
    }}>{leaving ? <Loading label="Saindo" /> : 'Sair'}</button>
    {failed && <p role="alert">Não foi possível sair. Tente novamente.</p>}
  </>
}

type Mode = 'login' | 'request' | 'update'

function Credentials({ mode }: { mode: Mode }) {
  const { db } = useApp()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const request = mode === 'request'
  const update = mode === 'update'

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const fields = new FormData(event.currentTarget)
    const email = String(fields.get('email') ?? '').trim()
    const password = String(fields.get('password') ?? '')
    setBusy(true)
    setError('')
    try {
      if (update) {
        if (password !== fields.get('repeat')) {
          setError('As senhas precisam ser iguais.')
          return
        }
        const result = await db.auth.updateUser({ password })
        if (result.error) throw result.error
        location.replace(routePath('admin'))
      } else if (request) {
        const result = await db.auth.resetPasswordForEmail(email, {
          redirectTo: location.origin + routePath('login') + '?reset=1',
        })
        if (result.error) throw result.error
        setSent(true)
      } else {
        const result = await db.auth.signInWithPassword({ email, password })
        if (result.error) throw result.error
      }
    } catch {
      setError(request ? 'Não foi possível solicitar o link. Aguarde e tente novamente.'
        : update ? 'Não foi possível salvar. Use outra senha ou solicite um novo link.'
        : 'Confira seu e-mail, a confirmação da conta e a senha.')
    } finally {
      setBusy(false)
    }
  }

  return <>
    {sent ? <p role="status">Se a conta estiver cadastrada, abra o link enviado por e-mail neste mesmo navegador.</p>
      : <form className="grid gap-4" onSubmit={submit}>
        {!update && <label>E-mail<input className={input} required type="email" name="email" autoComplete="username" /></label>}
        {!request && <label>{update ? 'Nova senha (mínimo de 12 caracteres)' : 'Senha'}
          <input className={input} required type="password" name="password" minLength={update ? 12 : undefined}
            autoComplete={update ? 'new-password' : 'current-password'} /></label>}
        {update && <label>Repita a nova senha<input className={input} required type="password" name="repeat" autoComplete="new-password" /></label>}
        {error && <p role="alert">{error}</p>}
        <button className={button} disabled={busy}>{busy ? <Loading label="Aguarde" /> : request ? 'Enviar link por e-mail' : update ? 'Salvar nova senha' : 'Entrar'}</button>
      </form>}
    <Link className="py-2 underline" to={mode === 'login' ? '/login?recuperar=1' : '/login'}>
      {mode === 'login' ? 'Primeiro acesso ou esqueci a senha' : 'Voltar ao acesso'}
    </Link>
  </>
}

export function Component() {
  const { session } = useApp()
  const owner = useOwner()
  const [params] = useSearchParams()
  const reset = params.has('reset')
  const mode = params.has('recuperar') || reset ? 'request' : 'login'
  if (session && !owner.isError && owner.data && !reset) return <Navigate replace to="/admin" />
  return <main className="mx-auto grid min-h-dvh max-w-md content-center gap-5 p-page">
    <a href={sitePath()} className="font-display text-2xl text-primary">
      <img src={sitePath('rhay-silva.svg')} alt="Rhay Silva Estética Humanizada" width="220" height="58" />
    </a>
    <h1 className="text-2xl font-semibold">{reset && session ? 'Defina sua senha' : mode === 'request' ? 'Acesso por e-mail' : 'Área profissional'}</h1>
    {session ? <>
      {owner.isPending ? <Loading label="Verificando acesso" variant="panel" />
        : owner.isError ? <button onClick={() => owner.refetch()}>Falha ao verificar. Tentar novamente</button>
        : owner.data ? <Credentials mode="update" />
        : <p role="alert">Esta conta não tem acesso ao painel.</p>}
      <AccountButton />
    </> : <>
      {reset && <p role="alert">Link inválido ou expirado. Solicite outro neste navegador.</p>}
      <Credentials key={mode} mode={mode} />
    </>}
  </main>
}
