import { useEffect } from 'react'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { live } from './store'

/** Calcula el progreso por secciones (0..5) y activa el scroll suave. */
export function useScrollProgress(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    gsap.registerPlugin(ScrollTrigger)
    // Lenis movido por el reloj de GSAP, para que ScrollTrigger y el scroll suave vayan sincronizados
    const lenis = reduce ? null : new Lenis({ lerp: 0.09 })
    const tick = (time: number) => lenis?.raf(time * 1000)
    if (lenis) {
      lenis.on('scroll', ScrollTrigger.update)
      gsap.ticker.add(tick)
      gsap.ticker.lagSmoothing(0)
    }
    ;(window as unknown as { __lenis?: Lenis | null }).__lenis = lenis

    let tops: number[] = []
    const measure = () => {
      tops = [...document.querySelectorAll<HTMLElement>('[data-section]')].map(
        (el) => el.getBoundingClientRect().top + window.scrollY,
      )
    }
    const update = () => {
      const y = window.scrollY
      let p = 0
      for (let i = 0; i < tops.length; i++) {
        const next = tops[i + 1] ?? document.documentElement.scrollHeight - window.innerHeight
        if (y >= tops[i] && (y < next || i === tops.length - 1)) {
          p = i + Math.min(1, (y - tops[i]) / Math.max(1, next - tops[i]))
          break
        }
      }
      live.p = Math.min(p, tops.length - 1)
      document.documentElement.style.setProperty('--p', live.p.toFixed(3))
    }
    const onMouse = (e: PointerEvent) => {
      live.mouseX = (e.clientX / window.innerWidth) * 2 - 1
      live.mouseY = -(e.clientY / window.innerHeight) * 2 + 1
    }
    measure()
    update()
    const ro = new ResizeObserver(() => {
      measure()
      update()
    })
    ro.observe(document.body)
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('pointermove', onMouse, { passive: true })

    return () => {
      gsap.ticker.remove(tick)
      lenis?.destroy()
      ro.disconnect()
      window.removeEventListener('scroll', update)
      window.removeEventListener('pointermove', onMouse)
    }
  }, [enabled])
}

export function scrollToSection(i: number) {
  const el = document.querySelectorAll<HTMLElement>('[data-section]')[i]
  if (!el) return
  const lenis = (window as unknown as { __lenis?: Lenis | null }).__lenis
  if (lenis) lenis.scrollTo(el, { duration: 1.6 })
  else el.scrollIntoView({ behavior: 'smooth' })
}
