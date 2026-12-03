# Jamaica — web conceptual 3D

Web de muestra de diseño gráfico + Three.js para la bebida "Jamaica" (proyecto universitario de un compañero, usada con permiso).

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # genera dist/ (estático)
```

## Qué tiene
- **Partículas**: ~26 000 puntos forman el logo y la palabra JAMAICA, el mouse los empuja, y al hacer scroll se transforman en la lata.
- **Lata 3D** hecha en código (sin modelos externos) con etiqueta dibujada en canvas, gotas de condensación y aluminio.
- **Gota líquida de vidrio** (MeshTransmissionMaterial) que se deforma y reacciona a la velocidad del mouse.
- **Scroll cinematográfico** por 6 secciones + 3 sabores que cambian la lata y los colores de la página.

- **GSAP + ScrollTrigger**: títulos que suben línea por línea (SplitText con máscara), parallax, contador de ingredientes y texto corrido que reacciona a la velocidad del scroll. Lenis va sincronizado con el reloj de GSAP.
- **Motion (Framer Motion)**: selector de sabores con píldora que se desliza (layoutId) y cambio de texto animado.
- **Rendimiento**: la escena 3D se carga aparte (lazy), la resolución se adapta a los FPS (PerformanceMonitor) y se libera memoria de la GPU al desmontar.
- Respeta "reducir movimiento" del sistema operativo.

## Editar
- Nombres, créditos y sabores: `src/config.ts`
- Diseño de la etiqueta: `src/three/label.ts`
- Movimiento de la lata por sección: `src/three/choreo.ts`
- Animaciones del texto: `src/useAnimations.ts`
