import * as THREE from 'three'
import { FLAVORS, GOLD, WINE, type Flavor } from '../config'
import { PETAL_PATH, labelImages } from '../brand'

export { PETAL_PATH }

// Medidas de la lata (unidades 3D). La etiqueta cubre la parte recta del cuerpo.
export const CAN = {
  radius: 0.5,
  labelBottom: -1.2,
  labelTop: 1.05,
}
const LABEL_H = CAN.labelTop - CAN.labelBottom

export const LABEL_W = 2048
export const LABEL_PX_H = Math.round((LABEL_W * LABEL_H) / (2 * Math.PI * CAN.radius))


const SILVER = '#e9ebee'
const CREAM = '#f7ece0'

export function drawHibiscus(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  lineColor: string,
) {
  ctx.save()
  ctx.translate(x, y)
  const s = size / 50
  ctx.scale(s, s)
  const petal = new Path2D(PETAL_PATH)
  for (let i = 0; i < 5; i++) {
    ctx.save()
    ctx.rotate((i * Math.PI * 2) / 5)
    ctx.fillStyle = color
    ctx.fill(petal)
    ctx.strokeStyle = lineColor
    ctx.lineWidth = 2.2
    ctx.stroke(petal)
    // venas
    ctx.lineWidth = 1.2
    ctx.globalAlpha = 0.55
    for (const k of [-1, 0, 1]) {
      ctx.beginPath()
      ctx.moveTo(0, -6)
      ctx.quadraticCurveTo(k * 8, -26, k * 10, -40)
      ctx.stroke()
    }
    ctx.globalAlpha = 1
    ctx.restore()
  }
  // estambre
  ctx.strokeStyle = lineColor
  ctx.lineWidth = 3
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.quadraticCurveTo(10, -14, 14, -34)
  ctx.stroke()
  ctx.fillStyle = lineColor
  for (const [dx, dy] of [
    [14, -36],
    [9, -33],
    [19, -32],
    [12, -29],
    [17, -38],
  ]) {
    ctx.beginPath()
    ctx.arc(dx, dy, 2.3, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

function drawLogo(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, ink: string, paper: string) {
  ctx.save()
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fillStyle = paper
  ctx.fill()
  ctx.lineWidth = r * 0.075
  ctx.strokeStyle = ink
  ctx.stroke()
  ctx.restore()
  drawHibiscus(ctx, x, y + r * 0.04, r * 0.78, ink, paper)
}

function drawBud(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  h: number,
  w: number,
  angle: number,
  shade: number,
) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)

  // sépalos laterales (hojitas en la base)
  for (const side of [-1, 1]) {
    ctx.beginPath()
    ctx.moveTo(side * w * 0.15, 0)
    ctx.quadraticCurveTo(side * w * 0.95, -h * 0.25, side * w * 0.8, -h * 0.62)
    ctx.quadraticCurveTo(side * w * 0.55, -h * 0.25, side * w * 0.05, -h * 0.1)
    ctx.closePath()
    const g = ctx.createLinearGradient(side * w, 0, 0, -h * 0.4)
    g.addColorStop(0, `rgb(${70 * shade},${6 * shade},${16 * shade})`)
    g.addColorStop(1, `rgb(${150 * shade},${18 * shade},${36 * shade})`)
    ctx.fillStyle = g
    ctx.fill()
  }

  // cuerpo del cáliz
  const body = new Path2D()
  body.moveTo(0, -h)
  body.bezierCurveTo(w * 0.32, -h * 0.78, w * 0.62, -h * 0.38, w * 0.46, 0)
  body.lineTo(-w * 0.46, 0)
  body.bezierCurveTo(-w * 0.62, -h * 0.38, -w * 0.32, -h * 0.78, 0, -h)
  const g = ctx.createLinearGradient(-w * 0.5, 0, w * 0.5, 0)
  const c = (r: number, gg: number, b: number) =>
    `rgb(${Math.min(255, r * shade)},${Math.min(255, gg * shade)},${Math.min(255, b * shade)})`
  g.addColorStop(0, c(60, 5, 14))
  g.addColorStop(0.3, c(190, 24, 44))
  g.addColorStop(0.45, c(232, 52, 66))
  g.addColorStop(0.7, c(150, 14, 32))
  g.addColorStop(1, c(55, 4, 12))
  ctx.fillStyle = g
  ctx.fill(body)

  // pliegues
  ctx.save()
  ctx.clip(body)
  ctx.strokeStyle = 'rgba(40,0,8,0.55)'
  ctx.lineWidth = Math.max(1.5, w * 0.03)
  for (const k of [-0.28, 0, 0.28]) {
    ctx.beginPath()
    ctx.moveTo(0, -h)
    ctx.quadraticCurveTo(w * k * 1.4, -h * 0.45, w * k * 1.2, 0)
    ctx.stroke()
  }
  // brillo
  ctx.strokeStyle = 'rgba(255,220,225,0.45)'
  ctx.lineWidth = Math.max(2, w * 0.05)
  ctx.beginPath()
  ctx.moveTo(-w * 0.02, -h * 0.92)
  ctx.quadraticCurveTo(-w * 0.2, -h * 0.5, -w * 0.18, -h * 0.12)
  ctx.stroke()
  ctx.restore()
  ctx.restore()
}

function drawLeafIcon(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  ctx.save()
  ctx.translate(x, y)
  ctx.strokeStyle = color
  ctx.lineWidth = r * 0.14
  ctx.beginPath()
  ctx.arc(0, 0, r, 0, Math.PI * 2)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(-r * 1.15, r * 1.15)
  ctx.lineTo(r * 1.15, -r * 1.15)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(-r * 0.45, r * 0.45)
  ctx.quadraticCurveTo(-r * 0.55, -r * 0.5, r * 0.45, -r * 0.45)
  ctx.quadraticCurveTo(r * 0.5, r * 0.5, -r * 0.45, r * 0.45)
  ctx.stroke()
  ctx.restore()
}

function raysLayer(W: number, H: number, cx: number, cy: number, spread: number, archClip?: Path2D) {
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const ctx = c.getContext('2d')!
  if (archClip) {
    const outside = new Path2D()
    outside.rect(0, 0, W, H)
    outside.addPath(archClip)
    ctx.clip(outside, 'evenodd')
  }
  ctx.strokeStyle = WINE
  ctx.lineWidth = 2.2
  const n = 120
  for (let i = 0; i <= n; i++) {
    const a = -Math.PI - 0.32 + (i / n) * (Math.PI + 0.64)
    ctx.globalAlpha = i % 2 ? 0.45 : 0.75
    ctx.beginPath()
    ctx.moveTo(cx + Math.cos(a) * 250, cy + Math.sin(a) * 250)
    ctx.lineTo(cx + Math.cos(a) * 1600, cy + Math.sin(a) * 1600)
    ctx.stroke()
  }
  // desvanecer hacia los lados para que solo quede en el frente
  ctx.globalAlpha = 1
  ctx.globalCompositeOperation = 'destination-in'
  const g = ctx.createLinearGradient(cx - spread, 0, cx + spread, 0)
  g.addColorStop(0, 'rgba(0,0,0,0)')
  g.addColorStop(0.22, 'rgba(0,0,0,1)')
  g.addColorStop(0.78, 'rgba(0,0,0,1)')
  g.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, H)
  return c
}

/** Dibuja la etiqueta completa (360°) de un sabor. El frente queda en el centro del canvas. */
export function drawLabel(flavor: Flavor): HTMLCanvasElement {
  const W = LABEL_W
  const H = LABEL_PX_H
  const cx = W / 2
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!

  // Aluminio
  const bg = ctx.createLinearGradient(0, 0, 0, H)
  bg.addColorStop(0, '#f3f4f6')
  bg.addColorStop(0.5, SILVER)
  bg.addColorStop(1, '#d9dce0')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)
  // cepillado
  for (let i = 0; i < 2600; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.12)' : 'rgba(120,125,135,0.06)'
    ctx.fillRect(Math.random() * W, Math.random() * H, 80 + Math.random() * 500, 1)
  }

  const bandY = Math.round(H * 0.82)
  const logoY = Math.round(H * 0.35)

  // Arco dorado
  const arch = new Path2D()
  arch.moveTo(cx - 470, bandY)
  arch.bezierCurveTo(cx - 470, H * 0.45, cx - 330, H * 0.17, cx, H * 0.17)
  arch.bezierCurveTo(cx + 330, H * 0.17, cx + 470, H * 0.45, cx + 470, bandY)
  arch.closePath()

  // Rayos (fuera del arco)
  ctx.drawImage(raysLayer(W, H, cx, logoY, 760, arch), 0, 0)

  ctx.save()
  ctx.strokeStyle = GOLD
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.moveTo(cx - 470, bandY)
  ctx.bezierCurveTo(cx - 470, H * 0.45, cx - 330, H * 0.17, cx, H * 0.17)
  ctx.bezierCurveTo(cx + 330, H * 0.17, cx + 470, H * 0.45, cx + 470, bandY)
  ctx.stroke()
  ctx.restore()

  // Textos superiores
  ctx.fillStyle = WINE
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  ctx.font = '600 34px "Inter Variable", Inter, sans-serif'
  ctx.letterSpacing = '2px'
  ctx.fillText('BEBIDA', cx, logoY - 150)
  ctx.fillText('GASIFICADA', cx, logoY - 110)

  drawLogo(ctx, cx, logoY, 92, WINE, SILVER)

  // JAMAICA
  let size = 150
  ctx.letterSpacing = '4px'
  ctx.font = `400 ${size}px Marcellus`
  const target = 560
  size = (size * target) / ctx.measureText('JAMAICA').width
  ctx.font = `400 ${size}px Marcellus`
  ctx.fillStyle = WINE
  const nameY = logoY + 230
  ctx.fillText('JAMAICA', cx, nameY)

  ctx.font = '400 40px Marcellus'
  ctx.letterSpacing = '9px'
  const sub = flavor.id === 'clasica' ? '100% NATURAL' : `${flavor.sub} · 100% NATURAL`
  ctx.fillStyle = flavor.id === 'clasica' ? '#3a2a2c' : flavor.band
  ctx.fillText(sub, cx, nameY + 62)

  ctx.letterSpacing = '0px'
  ctx.font = '700 44px "Dancing Script"'
  ctx.fillStyle = GOLD
  ctx.fillText('Refrescante por Naturaleza', cx, nameY + 130)

  // Cálices de jamaica
  const base = bandY + 40
  const buds: [number, number, number, number, number][] = [
    // dx, h, w, angle, shade
    [-300, 150, 90, -1.05, 0.75],
    [300, 150, 90, 1.05, 0.75],
    [-235, 200, 100, -0.72, 0.8],
    [235, 200, 100, 0.72, 0.8],
    [-150, 250, 110, -0.42, 0.9],
    [150, 250, 110, 0.42, 0.9],
    [-60, 290, 115, -0.14, 1],
    [60, 290, 115, 0.14, 1],
    [0, 320, 120, 0, 1.08],
    [-200, 160, 105, -0.55, 1.05],
    [200, 160, 105, 0.55, 1.05],
    [-105, 200, 115, -0.25, 1.15],
    [105, 200, 115, 0.25, 1.15],
    [0, 175, 120, 0.02, 1.2],
  ]
  for (const [dx, h, w, a, s] of buds) drawBud(ctx, cx + dx, base, h, w, a, s)

  // Franja inferior
  const band = ctx.createLinearGradient(0, bandY, 0, H)
  band.addColorStop(0, flavor.band)
  band.addColorStop(1, flavor.bandDark)
  ctx.fillStyle = band
  ctx.fillRect(0, bandY, W, H - bandY)
  ctx.fillStyle = GOLD
  ctx.fillRect(0, bandY - 3, W, 6)

  ctx.fillStyle = CREAM
  ctx.textAlign = 'left'
  ctx.font = '600 32px "Inter Variable", Inter, sans-serif'
  ctx.letterSpacing = '1px'
  const ty = bandY + 92
  drawLeafIcon(ctx, cx - 360, ty - 14, 20, CREAM)
  ctx.fillText('SIN', cx - 320, ty - 18)
  ctx.fillText('COLORANTES', cx - 320, ty + 20)
  ctx.fillStyle = GOLD
  ctx.fillRect(cx - 28, ty - 60, 4, 110)
  ctx.fillStyle = CREAM
  drawLeafIcon(ctx, cx + 40, ty - 14, 20, CREAM)
  ctx.fillText('SIN', cx + 80, ty - 36)
  ctx.fillText('SABORIZANTES', cx + 80, ty + 2)
  ctx.fillText('ARTIFICIALES', cx + 80, ty + 40)

  // Parte trasera (centrada en x = 0 y x = W, porque la etiqueta da la vuelta)
  for (const bx of [0, W]) drawBack(ctx, bx, H, bandY, flavor)

  return canvas
}

function drawBack(ctx: CanvasRenderingContext2D, bx: number, H: number, bandY: number, flavor: Flavor) {
  const y = H * 0.3
  ctx.drawImage(raysLayer(LABEL_W, H, bx, y, 520), 0, 0)
  drawLogo(ctx, bx, y, 70, WINE, SILVER)
  ctx.textAlign = 'center'
  ctx.fillStyle = WINE
  ctx.letterSpacing = '6px'
  ctx.font = '400 64px Marcellus'
  ctx.fillText('JAMAICA', bx, y + 170)
  ctx.letterSpacing = '0px'
  ctx.font = '700 38px "Dancing Script"'
  ctx.fillStyle = GOLD
  ctx.fillText('Refrescante por Naturaleza', bx, y + 230)
  ctx.font = '500 26px "Inter Variable", Inter, sans-serif'
  ctx.fillStyle = '#3a2a2c'
  ctx.letterSpacing = '3px'
  const lines = ['BEBIDA GASIFICADA', 'A BASE DE FLOR DE JAMAICA', flavor.id === 'clasica' ? 'SABOR CLÁSICO' : `SABOR ${flavor.sub.replace('+ ', '')}`]
  lines.forEach((l, i) => ctx.fillText(l, bx, y + 320 + i * 44))
  ctx.fillStyle = 'rgba(58,42,44,0.55)'
  ctx.font = '500 20px "Inter Variable", Inter, sans-serif'
  ctx.fillText('DISEÑO CONCEPTUAL · PROYECTO UNIVERSITARIO', bx, bandY - 40)
  ctx.letterSpacing = '0px'
}

/** Mapa de relieve con gotas de condensación. */
export function drawDroplets(): HTMLCanvasElement {
  const S = 1024
  const c = document.createElement('canvas')
  c.width = S
  c.height = S
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, S, S)
  const drop = (x: number, y: number, rx: number, ry: number) => {
    // dibuja también en los bordes para que el patrón se repita sin cortes
    for (const ox of [-S, 0, S])
      for (const oy of [-S, 0, S]) {
        const px = x + ox
        const py = y + oy
        if (px < -rx * 2 || px > S + rx * 2 || py < -ry * 2 || py > S + ry * 2) continue
        ctx.save()
        ctx.translate(px, py)
        ctx.scale(1, ry / rx)
        const g = ctx.createRadialGradient(-rx * 0.2, -rx * 0.2, 0, 0, 0, rx)
        g.addColorStop(0, 'rgba(255,255,255,1)')
        g.addColorStop(0.6, 'rgba(200,200,200,0.7)')
        g.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.arc(0, 0, rx, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }
  }
  for (let i = 0; i < 2200; i++) {
    const r = 1.5 + Math.random() * 3.5
    drop(Math.random() * S, Math.random() * S, r, r)
  }
  for (let i = 0; i < 260; i++) {
    const r = 5 + Math.random() * 9
    drop(Math.random() * S, Math.random() * S, r, r * (1 + Math.random() * 0.4))
  }
  // gotas que resbalan
  for (let i = 0; i < 18; i++) {
    const x = Math.random() * S
    const y = Math.random() * S
    const len = 60 + Math.random() * 160
    ctx.strokeStyle = 'rgba(170,170,170,0.6)'
    ctx.lineWidth = 3 + Math.random() * 3
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(x, y - len)
    ctx.quadraticCurveTo(x + (Math.random() - 0.5) * 14, y - len / 2, x, y)
    ctx.stroke()
    drop(x, y, 9, 11)
  }
  return c
}

/** En el arte, el frente está en el primer 50% (centro en 25%). Lo movemos al centro del canvas. */
function labelFromImage(img: HTMLImageElement) {
  const W = LABEL_W
  const H = LABEL_PX_H
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const ctx = c.getContext('2d')!
  ctx.drawImage(img, W * 0.25, 0, W, H)
  ctx.drawImage(img, W * 0.25 - W, 0, W, H)
  return c
}

let cache: { labels: THREE.CanvasTexture[]; canvases: HTMLCanvasElement[]; droplets: THREE.CanvasTexture } | null = null

export function getCanTextures() {
  if (cache) return cache
  const canvases = FLAVORS.map((f, i) => (labelImages[i] ? labelFromImage(labelImages[i]!) : drawLabel(f)))
  const labels = canvases.map((cv) => {
    const t = new THREE.CanvasTexture(cv)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
    t.wrapS = THREE.RepeatWrapping
    return t
  })
  const droplets = new THREE.CanvasTexture(drawDroplets())
  droplets.wrapS = droplets.wrapT = THREE.RepeatWrapping
  droplets.repeat.set(2, 1.6)
  cache = { labels, canvases, droplets }
  return cache
}
