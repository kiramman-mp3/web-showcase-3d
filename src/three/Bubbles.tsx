import { useEffect, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { live } from '../store'
import { bump } from './choreo'

const vertex = /* glsl */ `
  attribute float aRand;
  uniform float uTime;
  uniform float uSize;
  uniform float uScroll;
  varying float vRand;
  void main() {
    vec3 p = position;
    float speed = 0.25 + aRand * 0.6;
    p.y = mod(p.y + uTime * speed + uScroll * (1.0 + aRand) + 5.0, 10.0) - 5.0;
    p.x += sin(uTime * (0.8 + aRand) + aRand * 30.0) * 0.08;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (0.3 + aRand * aRand * 1.6) / -mv.z;
    vRand = aRand;
  }
`
const fragment = /* glsl */ `
  uniform float uOpacity;
  uniform vec3 uColor;
  varying float vRand;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;
    float ring = smoothstep(0.5, 0.42, d) * smoothstep(0.22, 0.44, d);
    float spot = smoothstep(0.14, 0.0, length(c - vec2(-0.16, -0.16)));
    float a = (ring * 0.7 + spot) * uOpacity * (0.4 + vRand * 0.6);
    gl_FragColor = vec4(uColor + spot * 0.4, a);
    #include <colorspace_fragment>
  }
`

export function Bubbles({ mobile }: { mobile: boolean }) {
  const { size } = useThree()
  const count = mobile ? 260 : 520
  const geometry = useMemo(() => {
    const pos = new Float32Array(count * 3)
    const rand = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      pos.set([(Math.random() - 0.5) * 12, (Math.random() - 0.5) * 10, -4 + Math.random() * 5.5], i * 3)
      rand[i] = Math.random()
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aRand', new THREE.BufferAttribute(rand, 1))
    return g
  }, [count])

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uSize: { value: 60 },
          uScroll: { value: 0 },
          uOpacity: { value: 0.5 },
          uColor: { value: new THREE.Color('#ffd9de') },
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

  useFrame((state) => {
    const u = material.uniforms
    u.uTime.value = state.clock.elapsedTime
    u.uScroll.value = live.pSmooth * 1.6
    u.uSize.value = 70 * Math.min(state.gl.getPixelRatio(), 2) * (size.height / 900)
    // más burbujas en la sección del líquido
    u.uOpacity.value = 0.35 + bump(3, 0.3, 0.9, live.pSmooth) * 0.65
  })

  return <points geometry={geometry} material={material} frustumCulled={false} />
}
