// Recursos de marca sin dependencias de Three.js (se cargan antes que la escena 3D).
import { FLAVORS } from './config'

// Pétalo del hibisco (se reutiliza en canvas y en SVG).
export const PETAL_PATH =
  'M0 0 C -20 -8 -30 -30 -18 -44 C -11 -51 -5 -47 0 -50 C 5 -47 11 -51 18 -44 C 30 -30 20 -8 0 0 Z'

// Etiquetas reales (recortadas del arte de imprenta). Si una falta, se usa la versión dibujada en código.
export const labelImages: (HTMLImageElement | null)[] = FLAVORS.map(() => null)

export function preloadLabelImages() {
  return Promise.all(
    FLAVORS.map(
      (f, i) =>
        new Promise<void>((resolve) => {
          const img = new Image()
          img.onload = () => {
            labelImages[i] = img
            resolve()
          }
          img.onerror = () => resolve()
          img.src = `${import.meta.env.BASE_URL}label-${f.id}.jpg`
        }),
    ),
  )
}

