import { Loading } from '@/app/Loading'
import { Gallery } from '@/admin/Gallery'
import { useRequestKey } from '@/features/availability/useRequestKey'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Pencil, Plus } from 'lucide-react'
import { useApp } from '@/app/providers'
import { formatPrice } from '@/lib/format'
import {
  defaults,
  explain,
  serviceSchema,
  type Service,
} from '../availability/model'

export function Services({
  services,
  refresh,
}: {
  services: Service[]
  refresh: () => Promise<unknown>
}) {
  const { db } = useApp()
  const requestKey = useRequestKey()
  const [editing, setEditing] = useState(false)
  const [message, notify] = useState('')
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Service>({
    resolver: zodResolver(serviceSchema),
    defaultValues: defaults,
  })
  function open(service: Service) {
    requestKey.clear()
    reset(service)
    setEditing(true)
    notify('')
  }
  const save = handleSubmit(async (payload) => {
    const { error } = await db.rpc('save_service', {
      payload,
      request_id: requestKey.forPayload(payload),
    })
    if (error) {
      notify(explain(error))
      return
    }
    requestKey.clear()
    await refresh()
    setEditing(false)
    notify('Serviço salvo.')
  })
  return (
    <section className="panel">
      <h2>Serviços</h2>
      {message && <p role="status">{message}</p>}
      {!editing ? (
        <>
          <button
            className="primary"
            onClick={() => open({ ...defaults, position: services.length })}
          >
            <Plus /> Novo serviço
          </button>
          {services.map((s) => (
            <div key={s.id} className="grid">
              <button className="row" onClick={() => open(s)}>
                <span className="min-w-0 break-words">
                  <strong>{s.name}</strong>
                  <small className="block">
                    {s.duration_minutes} min · pausa de {s.buffer_minutes} min{' '}
                    {formatPrice(s.price_cents)}
                    {s.package_price_cents ? ' · pacote ' + formatPrice(s.package_price_cents) : ''} {!s.active && '· Inativo'}
                  </small>
                </span>
                <Pencil className="shrink-0" />
              </button>
              {s.id && (
                <details>
                  <summary>Imagens de {s.name}</summary>
                  <Gallery service={s.id} />
                </details>
              )}
            </div>
          ))}
        </>
      ) : (
        <form onSubmit={save}>
          <label>
            Nome
            <input required maxLength={120} {...register('name')} />
          </label>
          <label>
            Descrição
            <textarea maxLength={2000} {...register('description')} />
          </label>
          <div className="pair">
            {(
              [
                ['duration_minutes', 'Duração (min)'],
                ['buffer_minutes', 'Pausa (min)'],
                ['position', 'Ordem'],
              ] as const
            ).map(([key, title]) => (
              <label key={key}>
                {title}
                <input
                  required
                  type="number"
                  min={key === 'duration_minutes' ? 1 : 0}
                  max={key === 'position' ? 2147483647 : 1440}
                  {...register(key, { valueAsNumber: true })}
                />
              </label>
            ))}
            {(['price_cents', 'package_price_cents'] as const).map(key => (
              <label key={key}>
                {key === 'price_cents' ? 'Preço avulso (R$)' : 'Pacote (R$, opcional)'}
                <Controller
                  name={key}
                  control={control}
                  render={({ field }) => (
                    <input
                      type="number"
                      min={key === 'price_cents' ? '0' : '0.01'}
                      step="0.01"
                      defaultValue={field.value == null ? '' : field.value / 100}
                      onChange={e => field.onChange(
                        e.target.value === '' ? null : Math.round(Number(e.target.value) * 100),
                      )}
                    />
                  )}
                />
              </label>
            ))}
            <label>
              Categoria
              <Controller
                name="category"
                control={control}
                render={({ field }) => (
                  <select value={field.value ?? ''} onChange={e => field.onChange(e.target.value || null)}>
                    <option value="">Sem categoria</option>
                    <option value="facial">Facial</option>
                    <option value="corporal">Corporal</option>
                  </select>
                )}
              />
            </label>
          </div>
          <small>Deixe o pacote em branco para remover a oferta. A exibição dos preços vale para o avulso e o pacote.</small>
          <label>
            Imagem (UUID opcional)
            <input
              {...register('image_id', { setValueAs: (v) => v || null })}
            />
          </label>
          <label>
            <input type="checkbox" {...register('show_price')} /> Mostrar preço
            no site
          </label>
          <label>
            <input type="checkbox" {...register('active')} /> Serviço ativo
          </label>
          {Object.keys(errors).length > 0 && (
            <p role="alert">
              {errors.price_cents?.message ||
                'Confira o nome, a duração e o identificador da imagem.'}
            </p>
          )}
          <button disabled={isSubmitting} className="primary">
            {isSubmitting ? <Loading label="Salvando serviço" /> : 'Salvar serviço'}
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => {
              setEditing(false)
              notify('')
            }}
          >
            Cancelar
          </button>
        </form>
      )}
    </section>
  )
}
