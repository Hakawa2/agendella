import { sitePath } from '@/app/paths'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { Site } from './api'
import './hero-media.css'

export function useMedia(query: string) {
  const [media] = useState(() => window.matchMedia(query))
  return useSyncExternalStore(
    (notify) => {
      media.addEventListener('change', notify)
      return () => media.removeEventListener('change', notify)
    },
    () => media.matches,
  )
}

type Props = Pick<Site, 'portrait' | 'hero'> & {
  paused: boolean
  onPlayingChange: (paused: boolean) => void
}

export function HeroMedia({ portrait, hero, paused, onPlayingChange }: Props) {
  const mobile = useMedia('(max-width: 740px)')
  const reduced =
    useMedia('(prefers-reduced-motion: reduce)') ||
    navigator.hardwareConcurrency <= 2 ||
    (navigator as Navigator & { connection?: { saveData: boolean } }).connection
      ?.saveData
  const desktop = hero?.desktop
  const frame = mobile ? hero?.mobile : desktop
  const [x, y] =
    frame?.focus ??
    desktop?.focus ??
    (portrait || frame?.poster || desktop?.poster ? [50, 50] : [36, 18])
  const poster = frame?.poster ?? desktop?.poster
  const clip = frame?.video ?? desktop?.video
  return (
    <div className="heroMedia" style={{ objectPosition: x + '% ' + y + '%' }}>
      <Poster
        key={JSON.stringify([poster, portrait])}
        poster={poster}
        portrait={portrait}
      />
      {clip && !reduced && (
        <Film
          key={clip}
          src={clip}
          paused={paused}
          onPlayingChange={onPlayingChange}
        />
      )}
    </div>
  )
}

function Poster({ poster, portrait }: { poster?: string; portrait?: string }) {
  const [index, setIndex] = useState(0)
  const sources = [...new Set([poster, portrait, sitePath('capa.webp')].filter(Boolean))]
  const src = sources[index]
  if (!src) return null
  return (
    <img
      src={src}
      alt={src === portrait ? 'Retrato profissional' : ''}
      fetchPriority="high"
      onError={() => setIndex(index + 1)}
    />
  )
}

function Film({
  src,
  paused,
  onPlayingChange,
}: Pick<Props, 'paused' | 'onPlayingChange'> & { src: string }) {
  const video = useRef<HTMLVideoElement>(null)
  const [visible, setVisible] = useState(false)
  const [started, setStarted] = useState(false)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const el = video.current
    if (!el || failed) return
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(!!entry?.isIntersecting),
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [failed])
  useEffect(() => {
    const el = video.current
    if (!el || failed || !visible || paused) return
    let active = true
    function sync() {
      if (!el) return
      if (document.hidden) el.pause()
      else
        void el.play().catch((error: DOMException) => {
          if (active && error.name !== 'AbortError') setFailed(true)
        })
    }
    sync()
    document.addEventListener('visibilitychange', sync)
    return () => {
      active = false
      document.removeEventListener('visibilitychange', sync)
      el.pause()
    }
  }, [paused, visible, failed])
  useEffect(() => {
    onPlayingChange(started && !failed)
    return () => onPlayingChange(false)
  }, [failed, started, onPlayingChange])
  if (failed) return null
  return (
    <>
      <video
        ref={video}
        src={src}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        onPlaying={() => setStarted(true)}
        onError={() => setFailed(true)}
        style={{ opacity: started ? 1 : 0 }}
      />
    </>
  )
}
