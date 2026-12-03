import { useEffect, useState } from 'react'
import { Hibiscus } from './Hibiscus'
import { preloadLabelImages } from '../brand'

/** Pantalla de carga: espera a que las fuentes estén listas (la etiqueta se dibuja con ellas). */
export function Loader({ onReady }: { onReady: () => void }) {
  const [n, setN] = useState(0)
  const [done, setDone] = useState(false)
  const [gone, setGone] = useState(false)

  useEffect(() => {
    let alive = true
    const start = performance.now()
    const fonts = Promise.all([
      document.fonts.load('400 100px Marcellus'),
      document.fonts.load('700 100px "Dancing Script"'),
      document.fonts.load('600 100px "Inter Variable"'),
      document.fonts.load('800 100px Syne'),
      preloadLabelImages(),
    ]).catch(() => undefined)
    let loaded = false
    fonts.then(() => (loaded = true))
    const tick = () => {
      if (!alive) return
      const t = (performance.now() - start) / 1400
      const v = Math.min(loaded ? 100 : 90, Math.round((1 - Math.pow(1 - Math.min(t, 1), 3)) * 100))
      setN(v)
      if (v >= 100) {
        setDone(true)
        onReady()
        setTimeout(() => setGone(true), 1200)
      } else requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
    return () => {
      alive = false
    }
  }, [onReady])

  if (gone) return null
  return (
    <div className={`loader ${done ? 'done' : ''}`} role="status" aria-label="Cargando">
      <div className="loader-inner">
        <Hibiscus size={64} />
        <span className="loader-count">{String(n).padStart(3, '0')}</span>
      </div>
    </div>
  )
}
