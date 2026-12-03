import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { MeshTransmissionMaterial, Text } from '@react-three/drei'
import * as THREE from 'three'
import { createNoise3D } from 'simplex-noise'
import syne from '@fontsource/syne/files/syne-latin-800-normal.woff?url'
import { live } from '../store'
import { smooth } from './choreo'

const noise3D = createNoise3D()

export function GlassBlob({ mobile }: { mobile: boolean }) {
  const { viewport, camera } = useThree()
  const group = useRef<THREE.Group>(null)
  const mesh = useRef<THREE.Mesh>(null)
  const seg = mobile ? 72 : 112

  const { geometry, base, normals } = useMemo(() => {
    const g = new THREE.SphereGeometry(1, seg, seg)
    return {
      geometry: g,
      base: (g.attributes.position.array as Float32Array).slice(),
      normals: (g.attributes.normal.array as Float32Array).slice(),
    }
  }, [seg])

  useEffect(() => () => geometry.dispose(), [geometry])

  const mouseLocal = useMemo(() => new THREE.Vector3(), [])
  const target = useMemo(() => new THREE.Vector3(), [])
  const ndc = useMemo(() => new THREE.Vector2(), [])
  const ray = useMemo(() => new THREE.Raycaster(), [])
  const energy = useRef(0)
  const last = useRef({ x: 0, y: 0 })

  useFrame((state, dt) => {
    const p = live.pSmooth
    const g = group.current
    if (!g || !mesh.current) return
    const y = p < 3 ? -4.8 * (1 - smooth(2.15, 3, p)) : 4.8 * smooth(3, 3.85, p)
    g.position.y = y
    g.visible = Math.abs(y) < 4.7
    if (!g.visible) return

    const t = state.clock.elapsedTime
    // dirección del mouse en el espacio de la gota
    ndc.set(live.mouseX, live.mouseY)
    ray.setFromCamera(ndc, camera)
    target.copy(ray.ray.direction).multiplyScalar(camera.position.z).add(ray.ray.origin)
    mesh.current.worldToLocal(target)
    target.normalize()
    mouseLocal.lerp(target, 1 - Math.exp(-dt * 6))
    // cuanto más rápido se mueve el mouse, más se agita la gota
    const speed = Math.hypot(live.mouseX - last.current.x, live.mouseY - last.current.y) / Math.max(dt, 0.001)
    last.current.x = live.mouseX
    last.current.y = live.mouseY
    energy.current = THREE.MathUtils.damp(energy.current, Math.min(speed * 0.08, 1), 3, dt)

    const pos = geometry.attributes.position.array as Float32Array
    const amp = 0.11 + energy.current * 0.12
    for (let i = 0; i < pos.length; i += 3) {
      const nx = normals[i]
      const ny = normals[i + 1]
      const nz = normals[i + 2]
      let d = noise3D(nx * 1.1 + t * 0.3, ny * 1.1 - t * 0.22, nz * 1.1) * amp
      d += noise3D(nx * 2.4 - t * 0.5, ny * 2.4, nz * 2.4 + t * 0.4) * 0.015 * (1 + energy.current * 2)
      const toward = nx * mouseLocal.x + ny * mouseLocal.y + nz * mouseLocal.z
      if (toward > 0) d += Math.pow(toward, 5) * 0.22
      pos[i] = base[i] + nx * d
      pos[i + 1] = base[i + 1] + ny * d
      pos[i + 2] = base[i + 2] + nz * d
    }
    geometry.attributes.position.needsUpdate = true
    geometry.computeVertexNormals()
    mesh.current.rotation.y = t * 0.15
    mesh.current.rotation.x = Math.sin(t * 0.3) * 0.2
  })

  const s = mobile ? 0.6 : 1.05
  // en pantallas angostas la palabra se salía por los lados
  const fontSize = Math.min(viewport.width * (mobile ? 0.11 : 0.15), 1.75)

  return (
    <group ref={group} position={[0, -5, 0]}>
      <Text
        font={syne}
        fontSize={fontSize}
        letterSpacing={-0.04}
        position={[0, 0.05, -1.6]}
        color="#f7ece0"
        anchorX="center"
        anchorY="middle"
      >
        BURBUJAS
      </Text>
      <mesh ref={mesh} geometry={geometry} scale={s}>
        <MeshTransmissionMaterial
          backside
          backsideThickness={0.6}
          samples={mobile ? 4 : 8}
          resolution={mobile ? 384 : 768}
          thickness={1.1}
          roughness={0.04}
          ior={1.33}
          chromaticAberration={0.35}
          anisotropicBlur={0.1}
          distortion={0.35}
          distortionScale={0.4}
          temporalDistortion={0.12}
          color="#ffd6dc"
          attenuationColor="#c0142f"
          attenuationDistance={2.6}
          clearcoat={1}
        />
      </mesh>
    </group>
  )
}
