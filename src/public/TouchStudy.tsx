import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Minus, Pause, Play, Plus } from 'lucide-react'
import massage from './massagem.webp'
import type { Service } from './api'
import { useMedia } from './HeroMedia'
import './touch-study.css'

const techniques = [
  {
    name: 'Drenagem linfática',
    intro: 'Movimentos leves e ritmados acompanham os caminhos da linfa. Aproxime a imagem para explorar esse trajeto.',
    detail: 'Os vasos linfáticos recolhem o excesso de líquido entre as células. A ilustração destaca um desses caminhos.',
  },
  {
    name: 'Massagem modeladora',
    intro: 'Manobras mais firmes mobilizam a pele e os tecidos logo abaixo dela. Aproxime a imagem para observar o movimento.',
    detail: 'Sob a pressão das mãos, os tecidos se comprimem e voltam à posição inicial. A massagem não dissolve gordura.',
  },
]

function normalize(name: string) {
  return name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase()
}

type Props = { services: Service[]; onBook: (id: string) => void }

export function TouchStudy({ services, onBook }: Props) {
  const options = techniques.flatMap((technique, index) => {
    const service = services.find(s => normalize(s.name) === normalize(technique.name))
    return service ? [{ ...technique, index, service }] : []
  })
  const [id, select] = useState('')
  const active = options.find(o => o.service.id === id) ?? options[0]
  const [zoom, setZoom] = useState(0)
  const [paused, pause] = useState(false)
  const reduced = useMedia('(prefers-reduced-motion: reduce)')
  const animation = useRef(0)
  const range = useRef<HTMLInputElement>(null)
  useEffect(() => () => cancelAnimationFrame(animation.current), [])
  if (!active) return null
  const deep = zoom >= 50
  const lymph = active.index === 0
  function move(target: number) {
    cancelAnimationFrame(animation.current)
    if (reduced) return setZoom(target)
    const start = performance.now()
    function frame(time: number) {
      const t = Math.min(1, Math.max(0, (time - start) / 950))
      setZoom(Math.round(zoom + (target - zoom) * t * t * (3 - 2 * t)))
      if (t < 1) animation.current = requestAnimationFrame(frame)
    }
    animation.current = requestAnimationFrame(frame)
  }

  return (
    <section className="touchStudy" aria-labelledby="touch-title">
      <div className="wrap touchGrid">
        <div className="touchIntro">
          <p className="eyebrow">Estética corporal</p>
          <h2 id="touch-title">A pele <em>em detalhe.</em></h2>
          <div className="touchOptions" role="group" aria-label="Técnica de massagem">
            {options.map(o => (
              <button key={o.service.id} aria-pressed={active === o}
                onClick={() => select(o.service.id)}>{o.name}</button>
            ))}
          </div>
          <p className="touchCopy" aria-live="polite">{deep ? active.detail : active.intro}</p>
        </div>
        <div className="touchViewer">
          <div className="touchFrame">
            <img src={massage} loading="lazy" aria-hidden={deep} alt="Mãos sobre o abdômen durante uma massagem"
              style={{ transform: 'scale(' + (1 + zoom / 86) + ')', opacity: Math.max(0, 1 - zoom / 60) }} />
            {zoom > 0 && <Tissue zoom={zoom} lymph={lymph} stopped={paused || reduced} />}
            {!deep && <button className="touchLens" aria-label="Explorar as camadas da pele" onClick={() => { range.current?.focus({ preventScroll: true }); move(100) }}><Plus /></button>}
            {deep && !reduced && <button className="touchPause" aria-label={paused ? 'Retomar movimento' : 'Pausar movimento'} onClick={() => pause(!paused)}>
              {paused ? <Play size={16} /> : <Pause size={16} />}
            </button>}
            <span className="touchCaption">{deep ? 'Ilustração sem escala' : 'Imagem ilustrativa'}</span>
          </div>
          <div className="touchRange">
            <button aria-label="Voltar à superfície" onClick={() => move(0)}><Minus size={18} /></button>
            <input ref={range} type="range" style={{ backgroundSize: zoom + '% 2px, 100% 2px' }} onPointerDown={() => cancelAnimationFrame(animation.current)} aria-label="Zoom da massagem" min="0" max="100" value={zoom}
              aria-valuetext={zoom + '% · ' + (deep ? 'Camadas da pele' : 'Superfície')}
              onChange={e => { cancelAnimationFrame(animation.current); setZoom(Number(e.target.value)) }} />
            <button aria-label="Ampliar até as camadas" onClick={() => move(100)}><Plus size={18} /></button>
          </div>
          <div className="touchEnds"><span>Superfície</span><span>Camadas da pele</span></div>
        </div>
        <a className="cta touchBook" href="#agenda" onClick={() => onBook(active.service.id)}>
          Agendar {lymph ? 'drenagem' : 'modeladora'} <ArrowUpRight size={18} />
        </a>
      </div>
    </section>
  )
}

function Tissue({ zoom, lymph, stopped }: { zoom: number; lymph: boolean; stopped: boolean }) {
  const host = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  const scene = useRef<ReturnType<typeof import('./tissue').createTissue> | null>(null)
  useEffect(() => {
    const el = host.current
    if (!el || !window.WebGL2RenderingContext || (navigator as Navigator & { connection?: { saveData: boolean } }).connection?.saveData) return
    let disposed = false
    void import('./tissue').then(({ createTissue }) => {
      if (disposed) return
      scene.current = createTissue(el, () => setReady(false))
      setReady(true)
    }).catch(() => { if (!disposed) setReady(false) })
    return () => {
      disposed = true
      scene.current?.dispose()
      scene.current = null
    }
  }, [])
  useEffect(() => {
    if (ready) scene.current?.update(zoom, lymph, stopped)
  }, [zoom, lymph, stopped, ready])
  return (
    <div className="touchModel" style={{ opacity: Math.min(1, Math.max(0, (zoom - 18) / 36)) }}
      aria-hidden={zoom < 50}>
      <div className="touchCanvas" ref={host} hidden={!ready} />
      {!ready && <svg viewBox="0 0 400 260" className="touchFallback" aria-hidden="true">
        <defs><pattern id="adipose" width="22" height="22" patternUnits="userSpaceOnUse">
          <circle cx="11" cy="11" r="10" fill="#efb76b" /></pattern></defs>
        <g className={!stopped && !lymph ? 'touchCompress' : ''}>
          <path fill="#ac583b" d="M30 75H263V195H30Z" />
          <path fill="url(#adipose)" d="M30 136H263V195H30Z" />
          <path fill="#d88171" d="M30 79H263V136H30Z" />
          <path fill="#ffcfab" d="M30 65H263V83Q240 92 213 83T163 83T113 83T63 83L30 83Z" />
          {lymph && <path d="M40 112Q100 80 150 115T257 108" stroke="#adf1d9" fill="none" strokeWidth="5" className={stopped ? '' : 'touchFlow'} />}
        </g>
      </svg>}
      <div className="touchLabels">
        <span>Epiderme</span><span>Derme</span><span>Hipoderme</span>
      </div>
      {lymph && <span className="touchKey">Vaso linfático</span>}
    </div>
  )
}
