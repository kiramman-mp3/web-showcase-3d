import { useEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Html, Lightformer, PerformanceMonitor } from '@react-three/drei'
import { Bloom, EffectComposer, Noise, Vignette } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import * as THREE from 'three'
import { Can } from './Can'
import { Particles } from './Particles'
import { Bubbles } from './Bubbles'
import { GlassBlob } from './GlassBlob'
import { bump, poseAt, smooth } from './choreo'
import { live, useStore } from '../store'
import { FLAVORS } from '../config'

const TAU = Math.PI * 2

function Rig({ mobile }: { mobile: boolean }) {
  const outer = useRef<THREE.Group>(null)
  const spin = useRef<THREE.Group>(null)
  const labels = useRef<THREE.Group>(null)
  const spinAngle = useRef(0)
  const boost = useRef(0)
  const flavor = useStore((s) => s.flavor)
  const first = useRef(true)

  // al cambiar de sabor, la lata da un giro
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    boost.current = 9
  }, [flavor])

  useFrame((state, dt) => {
    live.pSmooth = THREE.MathUtils.damp(live.pSmooth, live.p, 3.2, Math.min(dt, 0.05))
    const p = live.pSmooth
    const pose = poseAt(p, mobile)
    const o = outer.current
    const s = spin.current
    if (!o || !s) return

    // giro continuo (desaparece en el hero para que el logo quede de frente)
    const w = smooth(0.85, 1.45, p)
    boost.current = THREE.MathUtils.damp(boost.current, 0, 2.2, dt)
    spinAngle.current += dt * (0.32 * w + boost.current)
    if (w < 1) {
      const nearest = Math.round(spinAngle.current / TAU) * TAU
      spinAngle.current = THREE.MathUtils.damp(spinAngle.current, nearest, 3 * (1 - w), dt)
    }

    // un poco de reacción al mouse
    const mx = live.mouseX * w
    const my = live.mouseY * w
    o.position.set(pose.x, pose.y + Math.sin(state.clock.elapsedTime * 1.1) * 0.04 * w, pose.z)
    o.rotation.set(-my * 0.12, mx * 0.15, pose.rz)
    o.scale.setScalar(pose.s)
    s.rotation.y = pose.ry + spinAngle.current

    if (labels.current) {
      const vis = bump(2, 0.3, 0.7, p)
      labels.current.visible = vis > 0.01
      labels.current.children.forEach((c) => {
        const el = (c as THREE.Object3D).userData.el as HTMLElement | undefined
        if (el) el.style.opacity = String(vis)
      })
    }
  })

  return (
    <group ref={outer}>
      <group ref={spin}>
        <Can />
        <Particles mobile={mobile} />
      </group>
      <group ref={labels}>
        <FeatureLabel position={[0.55, 0.75, 0.2]} side="right" title="Sin colorantes" text="El rojo viene de la flor." />
        <FeatureLabel position={[-0.55, -0.45, 0.2]} side="left" title="Sin saborizantes artificiales" text="Sabe a jamaica de verdad." />
        <FeatureLabel position={[0.55, -0.15, 0.2]} side="right" title="Bebida gasificada" text="Burbuja fina y fresca." />
      </group>
    </group>
  )
}

function FeatureLabel({
  position,
  side,
  title,
  text,
}: {
  position: [number, number, number]
  side: 'left' | 'right'
  title: string
  text: string
}) {
  const ref = useRef<THREE.Group>(null)
  return (
    <group ref={ref} position={position}>
      <Html zIndexRange={[5, 0]} style={{ pointerEvents: 'none' }}>
        <div
          className={`feature-label ${side}`}
          ref={(el) => {
            if (ref.current && el) ref.current.userData.el = el
          }}
          style={{ opacity: 0 }}
        >
          <span className="dot" />
          <span className="line" />
          <div className="txt">
            <strong>{title}</strong>
            <span>{text}</span>
          </div>
        </div>
      </Html>
    </group>
  )
}

function Background() {
  const { scene } = useThree()
  const flavor = useStore((s) => s.flavor)
  const target = useRef(new THREE.Color(FLAVORS[0].bg))
  useEffect(() => {
    target.current.set(FLAVORS[flavor].bg)
  }, [flavor])
  useEffect(() => {
    scene.background = new THREE.Color(FLAVORS[0].bg)
  }, [scene])
  useFrame((_, dt) => {
    if (!(scene.background instanceof THREE.Color)) scene.background = new THREE.Color(FLAVORS[0].bg)
    const bg = scene.background
    bg.lerp(target.current, 1 - Math.exp(-dt * 3))
  })
  return null
}

function Lights() {
  const flavor = useStore((s) => s.flavor)
  const rim = useRef<THREE.PointLight>(null)
  const color = useRef(new THREE.Color(FLAVORS[0].accent))
  useEffect(() => {
    color.current.set(FLAVORS[flavor].accent)
  }, [flavor])
  useFrame((_, dt) => rim.current?.color.lerp(color.current, 1 - Math.exp(-dt * 3)))
  return (
    <>
      <ambientLight intensity={0.25} />
      <directionalLight position={[3, 4, 5]} intensity={1.4} />
      <pointLight ref={rim} position={[-3, 1, -2]} intensity={25} distance={12} />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={3} position={[0, 4, 2]} scale={[8, 1.2, 1]} rotation-x={Math.PI / 2} />
        <Lightformer form="rect" intensity={2.2} position={[-4, 0.5, 1]} scale={[1.2, 6, 1]} rotation-y={Math.PI / 2} />
        <Lightformer form="rect" intensity={2.2} position={[4, 0.5, 1]} scale={[1.2, 6, 1]} rotation-y={-Math.PI / 2} />
        <Lightformer form="rect" intensity={1.2} color="#ff3a5c" position={[0, -2, -4]} scale={[8, 2, 1]} />
        <Lightformer form="ring" intensity={2.5} position={[2, 2, 4]} scale={1.5} />
      </Environment>
    </>
  )
}

export function Scene() {
  const [mobile, setMobile] = useState(() => window.innerWidth < 760)
  useEffect(() => {
    const on = () => setMobile(window.innerWidth < 760)
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])

  // Calidad adaptable: si el equipo no llega a ~45 FPS, baja la resolución; si sobra, la sube.
  const maxDpr = Math.min(window.devicePixelRatio, mobile ? 1.5 : 1.75)
  const [dpr, setDpr] = useState(maxDpr)

  return (
    <div className="canvas-wrap" aria-hidden="true">
      <Canvas
        key={mobile ? 'm' : 'd'}
        dpr={dpr}
        camera={{ position: [0, 0, 6], fov: 35 }}
        gl={{ antialias: false, powerPreference: 'high-performance' }}
      >
        <PerformanceMonitor
          bounds={() => [45, 58]}
          flipflops={3}
          onDecline={() => setDpr((d) => Math.max(0.75, d - 0.25))}
          onIncline={() => setDpr((d) => Math.min(maxDpr, d + 0.25))}
          onFallback={() => setDpr(1)}
        />
        <Background />
        <Lights />
        <Rig mobile={mobile} />
        <GlassBlob mobile={mobile} />
        <Bubbles mobile={mobile} />
        <EffectComposer multisampling={mobile ? 0 : 4}>
          <Bloom intensity={0.55} luminanceThreshold={0.75} luminanceSmoothing={0.2} mipmapBlur />
          <Noise opacity={0.05} blendFunction={BlendFunction.OVERLAY} />
          <Vignette offset={0.25} darkness={0.7} />
        </EffectComposer>
      </Canvas>
    </div>
  )
}
