import type { RefObject } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP)

/** Animaciones del HTML con GSAP + ScrollTrigger (la escena 3D se mueve aparte, en useFrame). */
export function useAnimations(scope: RefObject<HTMLElement | null>, ready: boolean) {
  useGSAP(
    () => {
      if (!ready) return
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // 1) Entrada del inicio, justo cuando se abre la pantalla de carga
        const script = SplitText.create('.hero-script', { type: 'chars' })
        gsap
          .timeline({ delay: 0.45, defaults: { ease: 'expo.out' } })
          .from('.hero-top .eyebrow', { yPercent: 120, autoAlpha: 0, duration: 1.2 })
          .from(script.chars, { yPercent: 60, autoAlpha: 0, rotate: 8, stagger: 0.025, duration: 1 }, '-=0.9')
          .from('.hero-hint > *', { x: 30, autoAlpha: 0, stagger: 0.1, duration: 1 }, '-=0.9')
          .from('.nav > *', { y: -30, autoAlpha: 0, stagger: 0.08, duration: 1 }, '-=1')

        // 2) Títulos: cada línea sube desde una máscara
        gsap.utils.toArray<HTMLElement>('main h2').forEach((h2) => {
          SplitText.create(h2, {
            type: 'lines',
            mask: 'lines',
            autoSplit: true,
            onSplit: (self) =>
              gsap.from(self.lines, {
                yPercent: 115,
                rotate: 2,
                stagger: 0.09,
                duration: 1.2,
                ease: 'expo.out',
                scrollTrigger: { trigger: h2, start: 'top 85%', toggleActions: 'play none none reverse' },
              }),
          })
        })

        // 3) El resto del texto aparece escalonado
        gsap.utils.toArray<HTMLElement>('.reveal').forEach((block) => {
          const items = block.querySelectorAll(':scope > :not(h2)')
          if (!items.length) return
          gsap.from(items, {
            y: 40,
            autoAlpha: 0,
            stagger: 0.1,
            duration: 1,
            ease: 'power3.out',
            scrollTrigger: { trigger: block, start: 'top 80%', toggleActions: 'play none none reverse' },
          })
        })

        // 4) Parallax suave de los bloques de texto
        gsap.utils.toArray<HTMLElement>('.s-left .copy, .s-right .copy').forEach((copy) => {
          gsap.fromTo(
            copy,
            { yPercent: 12 },
            {
              yPercent: -12,
              ease: 'none',
              scrollTrigger: { trigger: copy.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
            },
          )
        })

        // 5) Números de la sección de ingredientes
        gsap.utils.toArray<HTMLElement>('.stats b').forEach((b) => {
          const end = parseInt(b.textContent || '0', 10)
          if (!end) return
          const o = { v: 0 }
          gsap.to(o, {
            v: end,
            duration: 1.4,
            ease: 'power2.out',
            onUpdate: () => (b.textContent = String(Math.round(o.v))),
            scrollTrigger: { trigger: b, start: 'top 90%', toggleActions: 'play none none reset' },
          })
        })

        // 6) Texto corrido final: acelera y cambia de sentido con el scroll
        const track = document.querySelector<HTMLElement>('.marquee > div')
        if (track) {
          const loop = gsap.to(track, { xPercent: -50, duration: 28, ease: 'none', repeat: -1 })
          let dir = 1
          ScrollTrigger.create({
            start: 0,
            end: 'max',
            onUpdate: (self) => {
              dir = self.direction
              const boost = Math.min(Math.abs(self.getVelocity()) / 250, 6)
              gsap.to(loop, { timeScale: dir * (1 + boost), duration: 0.2, overwrite: true })
              gsap.to(loop, { timeScale: dir, duration: 1.2, delay: 0.2, ease: 'power2.out' })
            },
          })
        }

        return () => script.revert()
      })

      ScrollTrigger.refresh()
      return () => mm.revert()
    },
    { scope, dependencies: [ready] },
  )
}
