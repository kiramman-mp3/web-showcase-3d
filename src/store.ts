import { create } from 'zustand'

type State = {
  flavor: number
  setFlavor: (i: number) => void
}

export const useStore = create<State>((set) => ({
  flavor: 0,
  setFlavor: (flavor) => set({ flavor }),
}))

// Estado mutable que se lee en cada frame (sin re-render de React).
export const live = {
  p: 0, // progreso por secciones: 0 = hero, 1 = sección 2, ...
  pSmooth: 0,
  mouseX: 0, // -1..1
  mouseY: 0,
  mouseActive: 0, // 1 mientras hay un mouse encima o un dedo tocando la pantalla
}

export const SECTIONS = 6
