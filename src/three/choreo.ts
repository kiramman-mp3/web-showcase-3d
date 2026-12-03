import { MathUtils } from 'three'

export const smooth = (a: number, b: number, x: number) => {
  const t = MathUtils.clamp((x - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}

/** 1 cerca del centro `c`, baja a 0 al alejarse. */
export const bump = (c: number, inner: number, outer: number, x: number) =>
  1 - smooth(inner, outer, Math.abs(x - c))

export type Pose = { x: number; y: number; z: number; ry: number; rz: number; s: number }

// Una pose por sección (0 = hero ... 5 = créditos)
const DESKTOP: Pose[] = [
  { x: 0, y: 0, z: 0, ry: 0, rz: 0, s: 1 },
  { x: 1.35, y: -0.05, z: 0, ry: -0.6, rz: 0.2, s: 1 },
  { x: 0, y: -0.05, z: 0.3, ry: 0.4, rz: -0.08, s: 1.08 },
  { x: 0.3, y: 4.6, z: 0, ry: 2.2, rz: 0.6, s: 1 },
  { x: -1.35, y: 0, z: 0, ry: 0, rz: -0.16, s: 1 },
  { x: 1.55, y: -0.1, z: 0, ry: 0.3, rz: 0.14, s: 0.95 },
]
const MOBILE: Pose[] = [
  { x: 0, y: 0.25, z: 0, ry: 0, rz: 0, s: 0.62 },
  { x: 0, y: 0.45, z: 0, ry: -0.6, rz: 0.15, s: 0.72 },
  { x: 0, y: 0.25, z: 0, ry: 0.4, rz: -0.06, s: 0.78 },
  { x: 0, y: 4.6, z: 0, ry: 2.2, rz: 0.6, s: 0.7 },
  { x: 0, y: 0.5, z: 0, ry: 0, rz: -0.12, s: 0.7 },
  { x: 0, y: 0.6, z: 0, ry: 0.3, rz: 0.1, s: 0.62 },
]

const out: Pose = { x: 0, y: 0, z: 0, ry: 0, rz: 0, s: 1 }

export function poseAt(p: number, mobile: boolean): Pose {
  const keys = mobile ? MOBILE : DESKTOP
  const i = MathUtils.clamp(Math.floor(p), 0, keys.length - 1)
  const j = Math.min(i + 1, keys.length - 1)
  const t = smooth(0, 1, p - i)
  const a = keys[i]
  const b = keys[j]
  for (const k of Object.keys(out) as (keyof Pose)[]) out[k] = MathUtils.lerp(a[k], b[k], t)
  return out
}
