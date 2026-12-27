import { useRef } from 'react'

// Repetir a mesma intenção após falha de rede não deve duplicar serviços.
export function useRequestKey() {
  const last = useRef<{ body: string; id: string } | null>(null)
  return {
    forPayload(payload: unknown) {
      const body = JSON.stringify(payload)
      if (last.current?.body !== body)
        last.current = { body, id: crypto.randomUUID() }
      return last.current.id
    },
    clear() {
      last.current = null
    },
  }
}
