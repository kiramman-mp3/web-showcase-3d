import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { Loader } from './components/Loader'
import { Cursor } from './components/Cursor'
import { Progress } from './components/Progress'
import { Hibiscus } from './components/Hibiscus'
import { FlavorPicker } from './components/FlavorPicker'
import { useScrollProgress, scrollToSection } from './useScroll'
import { useAnimations } from './useAnimations'
import { useStore } from './store'
import { CREDITS, FLAVORS } from './config'

// La escena 3D (three, drei, postprocesado) se descarga en paralelo mientras corre la pantalla de carga
const Scene = lazy(() => import('./three/Scene').then((m) => ({ default: m.Scene })))
const preloadScene = import('./three/Scene')
void preloadScene

/** Cambia los colores de la página según el sabor (aislado para que App no se re-renderice). */
function ThemeSync() {
  const flavor = useStore((s) => s.flavor)
  useEffect(() => {
    const f = FLAVORS[flavor]
    const r = document.documentElement.style
    r.setProperty('--accent', f.accent)
    r.setProperty('--bg', f.bg)
    r.setProperty('--band', f.band)
  }, [flavor])
  return null
}

export function App() {
  const [ready, setReady] = useState(false)
  const onReady = useCallback(() => setReady(true), [])
  useScrollProgress(ready)
  const root = useRef<HTMLDivElement>(null)
  useAnimations(root, ready)

  return (
    <div ref={root}>
      <ThemeSync />
      <Loader onReady={onReady} />
      <Cursor />
      {ready && (
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      )}

      <header className="nav">
        <button className="brand" onClick={() => scrollToSection(0)} aria-label="Ir al inicio">
          <Hibiscus size={30} />
          <span>JAMAICA</span>
        </button>
        <nav className="nav-links">
          <button onClick={() => scrollToSection(1)}>Origen</button>
          <button onClick={() => scrollToSection(3)}>Burbujas</button>
          <button onClick={() => scrollToSection(4)}>Sabores</button>
        </nav>
        <span className="pill">Proyecto conceptual</span>
      </header>

      <Progress />

      <main className={ready ? 'ready' : ''}>
        {/* 0 — HERO */}
        <section data-section className="s s-hero">
          <div className="hero-top">
            <span className="eyebrow">Bebida gasificada · 100% natural</span>
          </div>
          <div className="hero-bottom">
            <p className="hero-script">Refrescante por naturaleza</p>
            <div className="hero-hint">
              <span className="only-mouse">Mueve el mouse sobre la flor</span>
              <span className="only-touch">Arrastra el dedo sobre la flor</span>
              <span className="scroll-cue">
                Desliza <i />
              </span>
            </div>
          </div>
        </section>

        {/* 1 — ORIGEN */}
        <section data-section className="s s-left">
          <div className="copy reveal">
            <span className="eyebrow">01 — Origen</span>
            <h2>
              Una flor
              <br />
              que <em>burbujea.</em>
            </h2>
            <p>
              La jamaica nace del cáliz del hibisco: rojo profundo, ácido y fresco. Aquí se convierte en una bebida con gas de
              330 ml, con un toque de canela y nada que esconder detrás del color.
            </p>
          </div>
        </section>

        {/* 2 — INGREDIENTES */}
        <section data-section className="s s-center">
          <div className="copy center reveal">
            <span className="eyebrow">02 — Lo que no lleva</span>
            <h2>Cero cosas raras.</h2>
          </div>
          <ul className="stats reveal">
            <li>
              <b>0</b>
              <span>colorantes</span>
            </li>
            <li>
              <b>0</b>
              <span>saborizantes artificiales</span>
            </li>
            <li>
              <b>4</b>
              <span>ingredientes: agua, flor de jamaica, canela y sacarosa</span>
            </li>
          </ul>
        </section>

        {/* 3 — BURBUJAS */}
        <section data-section className="s s-liquid">
          <div className="liquid-caption reveal">
            <span className="eyebrow">03 — Burbujas</span>
            <p>
              Gas fino, flor intensa. <span className="muted only-mouse">Mueve el mouse rápido y mira cómo reacciona la gota.</span>
              <span className="muted only-touch">Desliza rápido y mira cómo reacciona la gota.</span>
            </p>
          </div>
        </section>

        {/* 4 — SABORES */}
        <section data-section className="s s-right">
          <div className="copy reveal">
            <span className="eyebrow">04 — Sabores</span>
            <h2>
              Tres formas
              <br />
              de <em>jamaica.</em>
            </h2>
            <FlavorPicker />
            <p className="tiny">Clásica es la lata original. Limón y Jengibre son variaciones de concepto.</p>
          </div>
        </section>

        {/* 5 — CRÉDITOS */}
        <section data-section className="s s-end">
          <div className="marquee" aria-hidden="true">
            <div>
              {Array.from({ length: 4 }, (_, i) => (
                <span key={i}>
                  Refrescante por naturaleza <Hibiscus size={56} ring={false} />
                </span>
              ))}
            </div>
          </div>
          <footer className="credits reveal">
            <div>
              <span className="eyebrow">Créditos</span>
              <p>
                Proyecto conceptual de diseño web y 3D. La marca <strong>Jamaica</strong> y el diseño de la lata son de{' '}
                {CREDITS.brandOwner}, creados como proyecto de la Facultad de Ciencia e Ingeniería en Alimentos y Biotecnología
                (FCIAB) de la Universidad Técnica de Ambato, y usados con su permiso.
              </p>
            </div>
            <div>
              <span className="eyebrow">Diseño web y 3D</span>
              <p>
                {CREDITS.designer} — React, Three.js, React Three Fiber, shaders GLSL. La lata y las partículas se generan en
                código, sin modelos externos; la etiqueta es el arte original de imprenta.
              </p>
            </div>
            <button className="back-top" onClick={() => scrollToSection(0)}>
              Volver arriba ↑
            </button>
          </footer>
        </section>
      </main>
    </div>
  )
}
