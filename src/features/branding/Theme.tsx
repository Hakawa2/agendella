import { useState } from 'react'
import { base, contrast, type Tokens } from '@/lib/theme'
export type Brand = {
  name: string
  presentation: string | null
  city: string | null
  contact: string | null
  seo_title: string | null
  seo_description: string | null
  version: number
  tokens: Tokens
}
export function Theme({
  brand,
  save,
  busy,
}: {
  brand: Brand
  save: (b: Brand) => void
  busy: boolean
}) {
  const [tokens, change] = useState({ ...base, ...brand.tokens })
  const [name, rename] = useState(brand.name)
  const ok =
    contrast(tokens.paper, tokens.accent) >= 4.5 &&
    /^#([ef][0-9a-f]){3}$/i.test(tokens.paper) &&
    /^#([0-4][0-9a-f]){3}$/i.test(tokens.ink)
  return (
    <section className="panel">
      <h2>Minha marca</h2>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          const fields = Object.fromEntries(new FormData(e.currentTarget))
          save({
            ...brand,
            ...fields,
            name,
            tokens,
            contact: String(fields.contact).replace(/\D/g, ''),
          })
        }}
      >
        <label>
          Nome
          <input
            value={name}
            onChange={(e) => rename(e.target.value)}
            required
            minLength={2}
            maxLength={65}
          />
        </label>
        {(
          [
            ['city', 'Cidade', 80],
            ['presentation', 'Apresentação', 250],
            ['contact', 'WhatsApp com DDD', 24],
            ['seo_title', 'Título para buscas', 90],
            ['seo_description', 'Descrição para buscas', 200],
          ] as const
        ).map(([key, label, max]) => (
          <label key={key}>
            {label}
            <input name={key} defaultValue={brand[key] || ''} maxLength={max} />
          </label>
        ))}
        <label>
          Tipografia
          <select
            value={tokens.font}
            onChange={(e) =>
              change({ ...tokens, font: e.target.value as Tokens['font'] })
            }
          >
            <option value="classic">Clássica · Playfair Display</option>
            <option value="modern">Moderna · Montserrat</option>
          </select>
        </label>
        <div className="grid grid-cols-3 gap-2">
          {(['paper', 'ink', 'accent'] as const).map((key, i) => (
            <label key={key}>
              {['Fundo', 'Texto', 'Detalhe'][i]}
              <input
                type="color"
                value={tokens[key]}
                onChange={(e) => change({ ...tokens, [key]: e.target.value })}
              />
            </label>
          ))}
        </div>
        <div
          className="rounded-lg p-5 text-center text-2xl break-words"
          style={{
            background: tokens.paper,
            color: tokens.ink,
            fontFamily:
              tokens.font === 'classic' ? '"Playfair Display", Georgia, serif' : 'Montserrat, sans-serif',
          }}
        >
          {name}
          <div className="text-sm" style={{ color: tokens.accent }}>
            Agendar meu horário
          </div>
        </div>
        {!ok && (
          <p role="alert">
            Escolha fundo claro (RGB ≥ 224), texto escuro (RGB ≤ 79) e detalhe
            com contraste de 4,5 ou mais.
          </p>
        )}
        <button className="primary" disabled={!ok || busy}>
          Salvar marca
        </button>
      </form>
    </section>
  )
}
