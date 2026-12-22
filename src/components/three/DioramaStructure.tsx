import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { StudioTextures } from './proceduralTextures'

function createStadiumStickGeometry(width: number, height: number, depth: number) {
  const shape = new THREE.Shape()
  const r = width / 2
  const straight = Math.max(0.01, height - width)
  const half = straight / 2

  shape.absarc(0, half, r, 0, Math.PI, false)
  shape.lineTo(-r, -half)
  shape.absarc(0, -half, r, Math.PI, Math.PI * 2, false)
  shape.lineTo(r, half)

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.0025,
    bevelSize: 0.002,
    bevelSegments: 2,
    curveSegments: 8,
  })
  geo.center()
  return geo
}

export function PopsicleFence({
  position,
  length,
  rotationY = 0,
  height = 0.24,
  woodMap,
}: {
  position: [number, number, number]
  length: number
  rotationY?: number
  height?: number
  woodMap: THREE.CanvasTexture
}) {
  const stickGeo = useMemo(() => createStadiumStickGeometry(0.052, height, 0.012), [height])

  useEffect(() => {
    return () => {
      stickGeo.dispose()
    }
  }, [stickGeo])

  const count = Math.max(3, Math.floor(length / 0.082))
  const sticks = useMemo(() => {
    const arr: number[] = []
    for (let i = 0; i < count; i++) {
      arr.push(-length / 2 + (i + 0.5) * (length / count))
    }
    return arr
  }, [count, length])

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {sticks.map((x, idx) => (
        <mesh
          key={idx}
          geometry={stickGeo}
          position={[x, height / 2, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            map={woodMap}
            color={idx % 2 === 0 ? '#E3BF8C' : '#D9B17C'}
            roughness={0.76}
          />
        </mesh>
      ))}
      <mesh position={[0, height * 0.34, -0.012]} castShadow>
        <boxGeometry args={[length, 0.024, 0.011]} />
        <meshStandardMaterial map={woodMap} color="#CCA06A" roughness={0.78} />
      </mesh>
      <mesh position={[0, height * 0.72, -0.012]} castShadow>
        <boxGeometry args={[length, 0.024, 0.011]} />
        <meshStandardMaterial map={woodMap} color="#CCA06A" roughness={0.78} />
      </mesh>
    </group>
  )
}

export function LatheGlassVessel({
  topRadius,
  bottomRadius,
  height,
  wall = 0.016,
  highlight = false,
  highlightColor = '#BAE6FD',
  useTransmission = false,
}: {
  topRadius: number
  bottomRadius: number
  height: number
  wall?: number
  highlight?: boolean
  highlightColor?: string
  useTransmission?: boolean
}) {
  const geo = useMemo(() => {
    const pts: THREE.Vector2[] = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(bottomRadius, 0),
      new THREE.Vector2(bottomRadius + 0.006, 0.03),
      new THREE.Vector2(topRadius, height - 0.02),
      new THREE.Vector2(topRadius + 0.008, height),
      new THREE.Vector2(topRadius - wall + 0.004, height),
      new THREE.Vector2(topRadius - wall, height - 0.02),
      new THREE.Vector2(bottomRadius - wall, 0.035),
      new THREE.Vector2(0, 0.035),
    ]
    return new THREE.LatheGeometry(pts, 40)
  }, [topRadius, bottomRadius, height, wall])

  useEffect(() => {
    return () => {
      geo.dispose()
    }
  }, [geo])

  if (useTransmission) {
    return (
      <mesh geometry={geo} position={[0, -height / 2, 0]} castShadow>
        <meshPhysicalMaterial
          color="#EDF7FC"
          transmission={0.86}
          ior={1.49}
          thickness={0.09}
          roughness={0.06}
          clearcoat={1}
          envMapIntensity={1.6}
        />
      </mesh>
    )
  }

  return (
    <mesh geometry={geo} position={[0, -height / 2, 0]}>
      <meshPhysicalMaterial
        color={highlight ? highlightColor : '#E8F4FA'}
        transparent
        opacity={highlight ? 0.34 : 0.25}
        roughness={0.04}
        metalness={0.08}
        clearcoat={1}
        clearcoatRoughness={0.04}
        envMapIntensity={2.2}
        depthWrite={false}
      />
    </mesh>
  )
}

export function RibbedFilterBottle({ exploded }: { exploded: boolean }) {
  const geo = useMemo(() => {
    // Ribbed clear PET bottle profile (matches real Expo filter cylinder)
    const pts: THREE.Vector2[] = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.27, 0),
      new THREE.Vector2(0.285, 0.05),
      new THREE.Vector2(0.285, 0.28),
      new THREE.Vector2(0.272, 0.31),
      new THREE.Vector2(0.285, 0.34),
      new THREE.Vector2(0.285, 0.58),
      new THREE.Vector2(0.272, 0.61),
      new THREE.Vector2(0.285, 0.64),
      new THREE.Vector2(0.285, 0.9),
      new THREE.Vector2(0.272, 0.93),
      new THREE.Vector2(0.285, 0.96),
      new THREE.Vector2(0.285, 1.17),
      new THREE.Vector2(0.294, 1.185),
      new THREE.Vector2(0.276, 1.185),
      new THREE.Vector2(0.272, 0.03),
      new THREE.Vector2(0, 0.03),
    ]
    return new THREE.LatheGeometry(pts, 44)
  }, [])

  useEffect(() => {
    return () => {
      geo.dispose()
    }
  }, [geo])

  return (
    <mesh geometry={geo} position={[0, 0.94, 0]}>
      <meshPhysicalMaterial
        color="#EBF6FC"
        transmission={exploded ? 0.93 : 0.85}
        ior={1.48}
        thickness={0.07}
        roughness={0.08}
        clearcoat={1}
        envMapIntensity={1.6}
      />
    </mesh>
  )
}

export function InstancedGranules({
  count,
  radius,
  height,
  colorA,
  colorB,
  scaleRange,
  seed,
}: {
  count: number
  radius: number
  height: number
  colorA: string
  colorB: string
  scaleRange: [number, number]
  seed: number
}) {
  const meshRef = useRef<THREE.InstancedMesh | null>(null)

  const transforms = useMemo(() => {
    let s = seed
    const rand = () => {
      s = (s * 16807) % 2147483647
      return (s - 1) / 2147483646
    }

    const dummy = new THREE.Object3D()
    const matrices: THREE.Matrix4[] = []
    const colors: THREE.Color[] = []
    const cA = new THREE.Color(colorA)
    const cB = new THREE.Color(colorB)

    for (let i = 0; i < count; i++) {
      // Concentrate along outer perimeter & top rim so visible through glass
      const angle = rand() * Math.PI * 2
      const radialBias = rand() > 0.35 ? 0.72 + rand() * 0.24 : rand() * 0.72
      const r = radialBias * (radius - 0.024)
      const y = (rand() - 0.5) * (height - 0.026)

      dummy.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r)
      dummy.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI)
      const sc = scaleRange[0] + rand() * (scaleRange[1] - scaleRange[0])
      dummy.scale.set(sc * (0.8 + rand() * 0.5), sc * (0.65 + rand() * 0.5), sc * (0.8 + rand() * 0.5))
      dummy.updateMatrix()
      matrices.push(dummy.matrix.clone())
      colors.push(cA.clone().lerp(cB, rand()))
    }
    return { matrices, colors }
  }, [count, radius, height, colorA, colorB, scaleRange, seed])

  useEffect(() => {
    const mesh = meshRef.current
    if (!mesh) return
    transforms.matrices.forEach((mat, i) => {
      mesh.setMatrixAt(i, mat)
      mesh.setColorAt(i, transforms.colors[i])
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }, [transforms])

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} castShadow receiveShadow>
      <dodecahedronGeometry args={[1, 0]} />
      <meshStandardMaterial roughness={0.82} metalness={0.05} />
    </instancedMesh>
  )
}

export function FilterMediaLayer({
  order,
  height,
  highlight,
  textures,
}: {
  order: number
  height: number
  highlight: boolean
  textures: StudioTextures
}) {
  const texMap =
    order === 1 || order === 3
      ? textures.foam
      : order === 2
        ? textures.charcoal
        : order === 4
          ? textures.gravel
          : order === 5
            ? textures.sand
            : textures.cotton

  return (
    <group>
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[0.252, 0.252, height - 0.008, 32]} />
        <meshStandardMaterial
          map={texMap}
          bumpMap={textures.bumpFine}
          bumpScale={order === 2 || order === 4 ? 0.016 : 0.007}
          color={highlight ? '#7DD3FC' : '#FFFFFF'}
          emissive={highlight ? '#0C6E83' : '#000000'}
          emissiveIntensity={highlight ? 0.42 : 0}
          roughness={order === 2 ? 0.88 : 0.84}
        />
      </mesh>
      {order === 2 && (
        <InstancedGranules
          count={72}
          radius={0.252}
          height={height}
          colorA="#171A1F"
          colorB="#374151"
          scaleRange={[0.015, 0.028]}
          seed={71}
        />
      )}
      {order === 4 && (
        <InstancedGranules
          count={64}
          radius={0.252}
          height={height}
          colorA="#57534E"
          colorB="#D6D3D1"
          scaleRange={[0.018, 0.032]}
          seed={83}
        />
      )}
    </group>
  )
}

export function ExternalBucketModel({ highlight }: { highlight: boolean }) {
  const bucketGeo = useMemo(() => {
    const pts: THREE.Vector2[] = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.32, 0),
      new THREE.Vector2(0.38, 0.82),
      new THREE.Vector2(0.405, 0.84),
      new THREE.Vector2(0.405, 0.86),
      new THREE.Vector2(0.365, 0.86),
      new THREE.Vector2(0.358, 0.82),
      new THREE.Vector2(0.305, 0.03),
      new THREE.Vector2(0, 0.03),
    ]
    return new THREE.LatheGeometry(pts, 40)
  }, [])

  useEffect(() => {
    return () => {
      bucketGeo.dispose()
    }
  }, [bucketGeo])

  return (
    <group>
      <mesh geometry={bucketGeo} position={[0, -0.42, 0]} castShadow receiveShadow>
        <meshStandardMaterial
          color={highlight ? '#FEF3C7' : '#ECEFF2'}
          emissive={highlight ? '#B86B21' : '#000000'}
          emissiveIntensity={highlight ? 0.22 : 0}
          roughness={0.46}
        />
      </mesh>
      {/* Red AsianPaints-style accent band matching real photo */}
      <mesh position={[0, 0.08, 0]}>
        <cylinderGeometry args={[0.366, 0.352, 0.18, 36, 1, true]} />
        <meshStandardMaterial color="#8B1E1E" roughness={0.48} />
      </mesh>
      {/* Steel bucket bail handle */}
      <mesh position={[0, 0.42, 0]} rotation={[0.45, 0, 0]}>
        <torusGeometry args={[0.39, 0.008, 8, 32, Math.PI]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.88} roughness={0.22} />
      </mesh>
      {/* Dirty water inside bucket */}
      <mesh position={[0, 0.31, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.352, 32]} />
        <meshPhysicalMaterial
          color="#6F441C"
          roughness={0.14}
          clearcoat={0.8}
          clearcoatRoughness={0.1}
        />
      </mesh>
    </group>
  )
}

export function AnimatedWaterHose({
  points,
  isPumpOn,
  color,
  radius = 0.025,
}: {
  points: [number, number, number][]
  isPumpOn: boolean
  color: string
  radius?: number
}) {
  const curve = useMemo(
    () => new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))),
    [points],
  )
  const tubeGeo = useMemo(() => new THREE.TubeGeometry(curve, 44, radius, 12, false), [curve, radius])

  useEffect(() => {
    return () => {
      tubeGeo.dispose()
    }
  }, [tubeGeo])

  const beadCount = 7
  const beadRefs = useRef<(THREE.Mesh | null)[]>([])
  const progressRef = useRef(0)

  useFrame((_, delta) => {
    if (!isPumpOn) return
    progressRef.current = (progressRef.current + delta * 0.48) % 1
    for (let i = 0; i < beadCount; i++) {
      const mesh = beadRefs.current[i]
      if (!mesh) continue
      const u = (progressRef.current + i / beadCount) % 1
      mesh.position.copy(curve.getPointAt(u))
    }
  })

  const startPt = points[0]
  const endPt = points[points.length - 1]

  return (
    <group>
      <mesh geometry={tubeGeo}>
        <meshPhysicalMaterial
          color="#E2F1F8"
          transparent
          opacity={0.44}
          roughness={0.08}
          clearcoat={1}
          envMapIntensity={1.8}
        />
      </mesh>
      {/* Silicone Barb Collars at Start & End */}
      <mesh position={startPt}>
        <sphereGeometry args={[radius * 1.25, 12, 12]} />
        <meshStandardMaterial color="#334155" roughness={0.5} metalness={0.2} />
      </mesh>
      <mesh position={endPt}>
        <sphereGeometry args={[radius * 1.25, 12, 12]} />
        <meshStandardMaterial color="#334155" roughness={0.5} metalness={0.2} />
      </mesh>

      {Array.from({ length: beadCount }).map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            beadRefs.current[i] = el
          }}
          visible={isPumpOn}
        >
          <capsuleGeometry args={[radius * 0.62, radius * 1.2, 6, 10]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.55}
            roughness={0.18}
          />
        </mesh>
      ))}
    </group>
  )
}
