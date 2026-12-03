import { useEffect, useState } from 'react'
import { live, SECTIONS } from '../store'
import { scrollToSection } from '../useScroll'

const NAMES = ['Inicio', 'Origen', 'Ingredientes', 'Burbujas', 'Sabores', 'Créditos']

export function Progress() {
  const [active, setActive] = useState(0)
  useEffect(() => {
    let raf = 0
    let last = -1
    const loop = () => {
      const i = Math.round(live.p)
      if (i !== last) setActive((last = i))
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])
  return (
    <nav className="progress" aria-label="Secciones">
      {Array.from({ length: SECTIONS }, (_, i) => (
        <button key={i} className={i === active ? 'on' : ''} onClick={() => scrollToSection(i)} aria-label={NAMES[i]}>
          <span>{NAMES[i]}</span>
        </button>
      ))}
    </nav>
  )
}
