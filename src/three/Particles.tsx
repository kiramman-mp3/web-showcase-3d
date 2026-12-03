import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { CAN, LABEL_PX_H, LABEL_W, drawHibiscus, getCanTextures } from './label'
import { live } from '../store'
import { smooth } from './choreo'

const vertex = /* glsl */ `
  attribute vec3 aB;
  attribute vec3 cA;
  attribute vec3 cB;
  attribute float aRand;
  uniform float uMorph;
  uniform float uTime;
  uniform float uSize;
  uniform float uOpacity;
  uniform vec3 uMouse;
  uniform float uMouseForce;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float start = aRand * 0.45;
    float t = smoothstep(start, start + 0.55, uMorph);
    vec3 pos = mix(position, aB, t);

    // remolino a mitad del viaje
    float mid = sin(t * 3.14159);
    pos += vec3(
      sin(uTime * 0.6 + aRand * 40.0),
      cos(uTime * 0.5 + aRand * 31.0),
      sin(uTime * 0.7 + aRand * 77.0) * 1.4
    ) * mid * 0.9;

    // brillo vivo
    pos += 0.01 * vec3(sin(uTime * 1.7 + aRand * 120.0), cos(uTime * 1.3 + aRand * 90.0), 0.0);

    // el mouse empuja las partículas
    vec2 d = pos.xy - uMouse.xy;
    float dist = length(d);
    float f = smoothstep(0.5, 0.0, dist) * uMouseForce;
    pos.xy += normalize(d + 0.0001) * f * 0.3;
    pos.z += f * (aRand - 0.3) * 1.2;

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (0.55 + aRand * 0.9) / -mv.z;

    vColor = mix(cA, cB, t) * (1.0 + f * 0.8);
    vAlpha = uOpacity;
  }
`

const fragment = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.1, d);
    gl_FragColor = vec4(vColor, a * vAlpha);
    #include <colorspace_fragment>
  }
`

/** Puntos del logo + palabra JAMAICA, centrados, con su color. */
function heroTargets(count: number, width: number) {
  const W = 1600
  const H = 900
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const ctx = c.getContext('2d', { willReadFrequently: true })!
  // logo
  ctx.beginPath()
  ctx.arc(W / 2, 260, 170, 0, Math.PI * 2)
  ctx.lineWidth = 14
  ctx.strokeStyle = '#ff5872'
  ctx.stroke()
  drawHibiscus(ctx, W / 2, 268, 135, '#e8304f', '#000000')
  // palabra
  ctx.globalCompositeOperation = 'source-over'
  ctx.fillStyle = '#fbeee2'
  ctx.textAlign = 'center'
  ctx.letterSpacing = '10px'
  let size = 200
  ctx.font = `400 ${size}px Marcellus`
  size = (size * 1350) / ctx.measureText('JAMAICA').width
  ctx.font = `400 ${size}px Marcellus`
  ctx.fillText('JAMAICA', W / 2, 760)

  const data = ctx.getImageData(0, 0, W, H).data
  const pix: number[] = []
  for (let y = 0; y < H; y += 2)
    for (let x = 0; x < W; x += 2) {
        const o = (y * W + x) * 4
        if (data[o + 3] > 140 && data[o] + data[o + 1] + data[o + 2] > 120) pix.push(x, y)
      }

  const pos = new Float32Array(count * 3)
  const col = new Float32Array(count * 3)
  const scale = width / W
  const tmp = new THREE.Color()
  for (let i = 0; i < count; i++) {
    const k = Math.floor(Math.random() * (pix.length / 2)) * 2
    const x = pix[k]
    const y = pix[k + 1]
    pos[i * 3] = (x - W / 2) * scale + (Math.random() - 0.5) * scale * 2
    pos[i * 3 + 1] = -(y - H / 2) * scale
    pos[i * 3 + 2] = (Math.random() - 0.5) * 0.08
    const o = (y * W + x) * 4
    tmp.setRGB(data[o] / 255, data[o + 1] / 255, data[o + 2] / 255, THREE.SRGBColorSpace)
    col.set([tmp.r, tmp.g, tmp.b], i * 3)
  }
  return { pos, col }
}

/** Puntos sobre la superficie de la lata, con el color de la etiqueta. */
function canTargets(count: number) {
  const cv = getCanTextures().canvases[0]
  const data = cv.getContext('2d')!.getImageData(0, 0, LABEL_W, LABEL_PX_H).data
  const pos = new Float32Array(count * 3)
  const col = new Float32Array(count * 3)
  const tmp = new THREE.Color()
  const h = CAN.labelTop - CAN.labelBottom
  for (let i = 0; i < count; i++) {
    const r = Math.random()
    if (r < 0.88) {
      const u = Math.random()
      const v = Math.random()
      const a = u * Math.PI * 2 + Math.PI
      pos.set([Math.sin(a) * CAN.radius, CAN.labelBottom + v * h, Math.cos(a) * CAN.radius], i * 3)
      const px = Math.min(LABEL_W - 1, Math.floor(u * LABEL_W))
      const py = Math.min(LABEL_PX_H - 1, Math.floor((1 - v) * LABEL_PX_H))
      const o = (py * LABEL_W + px) * 4
      tmp.setRGB(data[o] / 255, data[o + 1] / 255, data[o + 2] / 255, THREE.SRGBColorSpace)
      // el aluminio se ve muy blanco: lo apagamos un poco
      if (tmp.r > 0.6 && tmp.g > 0.6) tmp.multiplyScalar(0.55)
    } else {
      // tapa y fondo
      const top = r < 0.95
      const a = Math.random() * Math.PI * 2
      const rr = Math.sqrt(Math.random()) * (top ? 0.44 : 0.48)
      pos.set([Math.cos(a) * rr, top ? 1.29 : -1.3, Math.sin(a) * rr], i * 3)
      tmp.setRGB(0.5, 0.5, 0.55)
    }
    col.set([tmp.r, tmp.g, tmp.b], i * 3)
  }
  return { pos, col }
}

export function Particles({ mobile }: { mobile: boolean }) {
  const { viewport, camera, size } = useThree()
  const count = mobile ? 14000 : 26000

  const geometry = useMemo(() => {
    const heroWidth = Math.min(4.4, viewport.width * 0.88) / (mobile ? 0.62 : 1)
    const a = heroTargets(count, heroWidth)
    const b = canTargets(count)
    const rand = new Float32Array(count)
    for (let i = 0; i < count; i++) rand[i] = Math.random()
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(a.pos, 3))
    g.setAttribute('aB', new THREE.BufferAttribute(b.pos, 3))
    g.setAttribute('cA', new THREE.BufferAttribute(a.col, 3))
    g.setAttribute('cB', new THREE.BufferAttribute(b.col, 3))
    g.setAttribute('aRand', new THREE.BufferAttribute(rand, 1))
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 10)
    return g
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count, mobile])

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uMorph: { value: 0 },
          uTime: { value: 0 },
          uSize: { value: 30 },
          uOpacity: { value: 1 },
          uMouse: { value: new THREE.Vector3(99, 99, 0) },
          uMouseForce: { value: 1 },
        },
      }),
    [],
  )

  useEffect(
    () => () => {
      geometry.dispose()
      material.dispose()
    },
    [geometry, material],
  )

  const ref = useRef<THREE.Points>(null)
  const ray = useMemo(() => new THREE.Raycaster(), [])
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), [])
  const hit = useMemo(() => new THREE.Vector3(), [])
  const ndc = useMemo(() => new THREE.Vector2(), [])
  const active = useRef(0)

  useFrame((state, dt) => {
    const p = live.pSmooth
    const u = material.uniforms
    u.uTime.value = state.clock.elapsedTime
    u.uMorph.value = smooth(0.06, 0.98, p)
    u.uOpacity.value = 1 - smooth(1.12, 1.42, p)
    u.uSize.value = (mobile ? 22 : 30) * Math.min(state.gl.getPixelRatio(), 2) * (size.height / 900)
    // sin mouse ni dedo encima, el logo queda entero (antes quedaba un hueco en el centro)
    active.current = THREE.MathUtils.damp(active.current, live.mouseActive, live.mouseActive ? 8 : 2.5, dt)
    u.uMouseForce.value = (1 - smooth(0.6, 1.1, p)) * active.current
    if (ref.current) {
      ref.current.visible = u.uOpacity.value > 0.001
      ndc.set(live.mouseX, live.mouseY)
      ray.setFromCamera(ndc, camera)
      if (ray.ray.intersectPlane(plane, hit)) {
        ref.current.worldToLocal(hit)
        u.uMouse.value.lerp(hit, 1 - Math.exp(-dt * 10))
      }
    }
  })

  return <points ref={ref} geometry={geometry} material={material} frustumCulled={false} />
}
