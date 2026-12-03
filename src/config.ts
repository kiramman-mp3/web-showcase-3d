// Datos editables del proyecto.
export const CREDITS = {
  brandOwner: 'Christian Reyes',
  designer: 'Johan',
}

export type Flavor = {
  id: string
  name: string
  sub: string // texto bajo "JAMAICA" en la lata
  band: string // color de la franja inferior
  bandDark: string
  accent: string // color de acento de la página
  bg: string // fondo de la página
  note: string
}

// Clásica es la de la lata original. Limón y Jengibre son variaciones conceptuales.
export const FLAVORS: Flavor[] = [
  {
    id: 'clasica',
    name: 'Clásica',
    sub: '100% NATURAL',
    band: '#8e1b2a',
    bandDark: '#5e0f1b',
    accent: '#e8475f',
    bg: '#16040a',
    note: 'Flor de jamaica y burbujas. La original.',
  },
  {
    id: 'limon',
    name: '+ Limón',
    sub: '+ LIMÓN',
    band: '#4d7a1f',
    bandDark: '#2f4d12',
    accent: '#b8e04a',
    bg: '#0b1206',
    note: 'Un golpe cítrico que despierta la flor.',
  },
  {
    id: 'jengibre',
    name: '+ Jengibre',
    sub: '+ JENGIBRE',
    band: '#b0601c',
    bandDark: '#6e3a0d',
    accent: '#ffb35c',
    bg: '#150a03',
    note: 'Calor suave al final de cada trago.',
  },
]

export const GOLD = '#b8894b'
export const WINE = '#8e1b2a'
