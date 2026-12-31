import './loading.css'

type Props = {
  label: string
  variant?: 'spinner' | 'page' | 'panel' | 'calendar'
}

export function Loading({ label, variant = 'spinner' }: Props) {
  const skeleton = variant === 'calendar' || variant === 'panel'
  return (
    <span className={'loading loading-' + variant} role="status">
      <span className="sr-only">{label}</span>
      {skeleton ? (
        <span aria-hidden="true" className="loading-bars">
          {Array.from({ length: variant === 'calendar' ? 35 : 4 }, (_, i) => <i key={i} />)}
        </span>
      ) : <span className="loading-ring" aria-hidden="true" />}
    </span>
  )
}
