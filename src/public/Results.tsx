import { useState } from 'react'
import type { Site } from './api'

export function Results({ item }: { item: Site['gallery'][number] }) {
  const [split, set] = useState(50)
  const [missing, fail] = useState(false)
  if (missing) return null
  return (
    <figure className="min-w-0">
      <div className="relative aspect-square overflow-hidden rounded-xl">
        <img
          className="absolute inset-0 size-full object-cover"
          src={item.src}
          alt={(item.after ? 'Antes · ' : '') + item.alt}
          loading="lazy"
          onError={() => fail(true)}
        />
        {item.after && (
          <>
            <img
              className="absolute inset-0 size-full object-cover"
              src={item.after}
              alt={'Depois · ' + item.alt}
              loading="lazy"
              onError={() => fail(true)}
              style={{ clipPath: 'inset(0 0 0 ' + split + '%)' }}
            />
            <div
              aria-hidden="true"
              className="absolute inset-x-2 top-2 flex justify-between text-sm text-white"
            >
              <span className="rounded bg-black/70 p-1">Antes</span>
              <span className="rounded bg-black/70 p-1">Depois</span>
            </div>
            <span
              className="absolute inset-y-0 w-0.5 bg-white"
              style={{ left: split + '%' }}
            />
          </>
        )}
      </div>
      {item.after && (
        <input
          type="range"
          min={0}
          max={100}
          value={split}
          aria-label={'Comparar antes e depois · ' + item.alt}
          aria-valuetext={split + '% da imagem anterior'}
          onChange={(e) => set(Number(e.target.value))}
          style={{ width: '100%', height: 44, accentColor: 'var(--bronze)' }}
        />
      )}
      <figcaption>{item.alt}</figcaption>
    </figure>
  )
}
