import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { CAN, getCanTextures } from './label'
import { live, useStore } from '../store'
import { smooth } from './choreo'

function canProfile() {
  const pts: [number, number][] = [
    [0, -1.24],
    [0.18, -1.26],
    [0.32, -1.31],
    [0.4, -1.355],
    [0.445, -1.36],
    [0.475, -1.335],
    [0.497, -1.26],
    [0.5, -1.2],
    [0.5, 1.05],
    [0.493, 1.12],
    [0.468, 1.19],
    [0.448, 1.25],
    [0.443, 1.29],
    [0.449, 1.315],
    [0.446, 1.335],
    [0.432, 1.338],
    [0.424, 1.31],
    [0.418, 1.285],
    [0.0, 1.285],
  ]
  return pts.map(([x, y]) => new THREE.Vector2(x, y))
}

export function Can() {
  const { labels, droplets } = getCanTextures()
  const flavor = useStore((s) => s.flavor)

  const bodyGeo = useMemo(() => new THREE.LatheGeometry(canProfile(), 128), [])
  const labelGeo = useMemo(
    () =>
      new THREE.CylinderGeometry(
        CAN.radius + 0.0015,
        CAN.radius + 0.0015,
        CAN.labelTop - CAN.labelBottom,
        160,
        1,
        true,
        Math.PI,
        Math.PI * 2,
      ),
    [],
  )

  const metal = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#cfd3d8',
        metalness: 1,
        roughness: 0.22,
        clearcoat: 0.6,
        transparent: true,
      }),
    [],
  )
  const label = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        map: labels[0],
        metalness: 0.78,
        roughness: 0.3,
        clearcoat: 1,
        clearcoatRoughness: 0.12,
        bumpMap: droplets,
        bumpScale: 0.5,
        transparent: true,
      }),
    [labels, droplets],
  )

  useEffect(
    () => () => {
      bodyGeo.dispose()
      labelGeo.dispose()
      metal.dispose()
      label.dispose()
    },
    [bodyGeo, labelGeo, metal, label],
  )

  useEffect(() => {
    label.map = labels[flavor]
    label.needsUpdate = true
  }, [flavor, label, labels])

  const group = useRef<THREE.Group>(null)
  useFrame(() => {
    const p = live.pSmooth
    const o = smooth(1.02, 1.32, p)
    metal.opacity = label.opacity = o
    const solid = o > 0.999
    if (metal.transparent === solid) {
      metal.transparent = label.transparent = !solid
      metal.needsUpdate = label.needsUpdate = true
    }
    if (group.current) group.current.visible = o > 0.001
  })

  return (
    <group ref={group}>
      <mesh geometry={bodyGeo} material={metal} />
      <mesh geometry={labelGeo} material={label} position-y={(CAN.labelTop + CAN.labelBottom) / 2} />
      {/* anilla */}
      <group position={[0, 1.292, 0.1]}>
        <mesh material={metal} rotation-x={-Math.PI / 2}>
          <torusGeometry args={[0.07, 0.016, 12, 32]} />
        </mesh>
        <mesh material={metal} position={[0, 0, -0.11]} scale={[1, 0.25, 1]}>
          <cylinderGeometry args={[0.07, 0.075, 0.05, 32]} />
        </mesh>
        <mesh material={metal} position={[0, 0.004, -0.1]}>
          <cylinderGeometry args={[0.025, 0.025, 0.02, 16]} />
        </mesh>
      </group>
    </group>
  )
}
