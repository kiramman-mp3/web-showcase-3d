import type { CSSProperties } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { FLAVORS } from '../config'
import { useStore } from '../store'

const spring = { type: 'spring', stiffness: 420, damping: 34 } as const

/** Botones de sabor: la píldora clara se desliza al sabor elegido (layoutId). */
export function FlavorPicker() {
  const flavor = useStore((s) => s.flavor)
  const setFlavor = useStore((s) => s.setFlavor)
  const reduce = useReducedMotion()
  const f = FLAVORS[flavor]

  return (
    <div className="flavor-picker">
      <div className="flavors" role="radiogroup" aria-label="Sabor">
        {FLAVORS.map((fl, i) => {
          const on = i === flavor
          return (
            <motion.button
              key={fl.id}
              role="radio"
              aria-checked={on}
              className={on ? 'on' : ''}
              onClick={() => setFlavor(i)}
              style={{ '--sw': fl.band } as CSSProperties}
              whileHover={reduce ? undefined : { y: -2 }}
              whileTap={reduce ? undefined : { scale: 0.94 }}
              transition={spring}
            >
              {on && <motion.span layoutId="flavor-pill" className="flavor-pill" transition={reduce ? { duration: 0 } : spring} />}
              <motion.span className="swatch" animate={{ scale: on ? 1.15 : 1 }} transition={spring} />
              <span className="flavor-name">{fl.name}</span>
            </motion.button>
          )
        })}
      </div>
      <div className="flavor-note-wrap" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={f.id}
            className="flavor-note"
            initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -14, filter: 'blur(6px)' }}
            transition={{ duration: reduce ? 0 : 0.35, ease: 'easeOut' }}
          >
            {f.note}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  )
}
