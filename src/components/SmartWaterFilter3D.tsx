import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { ContactShadows, Environment, Html, Lightformer, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { COMPONENT_SPECS, FILTER_LAYERS } from '../data/projectData'

export interface SmartWaterFilter3DProps {
  selectedPartId: string | null
  onSelectPart: (partId: string | null) => void
  exploded: boolean
  isPumpOn: boolean
  isAlarmActive: boolean
  showLabels: boolean
  cameraResetKey: number
}

const DEFAULT_CAMERA_POS: [number, number, number] = [4.2, 3.2, 4.4]
const DEFAULT_CAMERA_TARGET: [number, number, number] = [0.05, 1.35, -0.1]

function useHoverCursor() {
  const [hovered, setHovered] = useState(false)
  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : 'auto'
    return () => {
      document.body.style.cursor = 'auto'
    }
  }, [hovered])
  return {
    hovered,
    bind: {
      onPointerOver: (e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation()
        setHovered(true)
      },
      onPointerOut: () => setHovered(false),
    },
  }
}

function CameraController({
  selectedPartId,
  cameraResetKey,
}: {
  selectedPartId: string | null
  cameraResetKey: number
}) {
  const { camera } = useThree()
  const controlsRef = useRef<OrbitControlsImpl | null>(null)
  const animState = useRef<{
    active: boolean
    pos: THREE.Vector3
    target: THREE.Vector3
  }>({
    active: false,
    pos: new THREE.Vector3(...DEFAULT_CAMERA_POS),
    target: new THREE.Vector3(...DEFAULT_CAMERA_TARGET),
  })

  useEffect(() => {
    if (selectedPartId && COMPONENT_SPECS[selectedPartId]) {
      const spec = COMPONENT_SPECS[selectedPartId]
      animState.current.pos.set(...spec.cameraPos)
      animState.current.target.set(...spec.cameraTarget)
      animState.current.active = true
    }
  }, [selectedPartId])

  useEffect(() => {
    if (cameraResetKey > 0) {
      animState.current.pos.set(...DEFAULT_CAMERA_POS)
      animState.current.target.set(...DEFAULT_CAMERA_TARGET)
      animState.current.active = true
    }
  }, [cameraResetKey])

  useFrame((_, delta) => {
    if (!animState.current.active || !controlsRef.current) return
    const t = Math.min(1, delta * 4.5)
    camera.position.lerp(animState.current.pos, t)
    controlsRef.current.target.lerp(animState.current.target, t)
    controlsRef.current.update()
    if (
      camera.position.distanceTo(animState.current.pos) < 0.03 &&
      controlsRef.current.target.distanceTo(animState.current.target) < 0.03
    ) {
      animState.current.active = false
    }
  })

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      target={DEFAULT_CAMERA_TARGET}
      minDistance={1.6}
      maxDistance={9.5}
      maxPolarAngle={Math.PI / 2 - 0.03}
      onStart={() => {
        animState.current.active = false
      }}
    />
  )
}

function PopsicleFence({
  position,
  length,
  rotationY = 0,
  height = 0.24,
}: {
  position: [number, number, number]
  length: number
  rotationY?: number
  height?: number
}) {
  const count = Math.max(3, Math.floor(length / 0.085))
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
        <mesh key={idx} position={[x, height / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.055, height, 0.014]} />
          <meshStandardMaterial color="#D9B382" roughness={0.78} />
        </mesh>
      ))}
      <mesh position={[0, height * 0.35, -0.012]} castShadow>
        <boxGeometry args={[length, 0.025, 0.012]} />
        <meshStandardMaterial color="#C89E68" roughness={0.8} />
      </mesh>
      <mesh position={[0, height * 0.72, -0.012]} castShadow>
        <boxGeometry args={[length, 0.025, 0.012]} />
        <meshStandardMaterial color="#C89E68" roughness={0.8} />
      </mesh>
    </group>
  )
}

function AnimatedWaterHose({
  points,
  isPumpOn,
  color,
  radius = 0.028,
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
  const tubeGeo = useMemo(() => new THREE.TubeGeometry(curve, 36, radius, 10, false), [curve, radius])

  useEffect(() => {
    return () => {
      tubeGeo.dispose()
    }
  }, [tubeGeo])

  const beadCount = 6
  const beadRefs = useRef<(THREE.Mesh | null)[]>([])
  const progressRef = useRef(0)

  useFrame((_, delta) => {
    if (!isPumpOn) return
    progressRef.current = (progressRef.current + delta * 0.45) % 1
    for (let i = 0; i < beadCount; i++) {
      const mesh = beadRefs.current[i]
      if (!mesh) continue
      const u = (progressRef.current + i / beadCount) % 1
      const pos = curve.getPointAt(u)
      mesh.position.copy(pos)
    }
  })

  return (
    <group>
      <mesh geometry={tubeGeo}>
        <meshPhysicalMaterial
          color="#E2F1F8"
          transparent
          opacity={0.42}
          roughness={0.12}
          metalness={0.05}
        />
      </mesh>
      {Array.from({ length: beadCount }).map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            beadRefs.current[i] = el
          }}
          visible={isPumpOn}
        >
          <sphereGeometry args={[radius * 0.72, 10, 10]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.45} roughness={0.2} />
        </mesh>
      ))}
    </group>
  )
}

function ClickablePart({
  id,
  selectedPartId,
  onSelectPart,
  position = [0, 0, 0],
  children,
}: {
  id: string
  selectedPartId: string | null
  onSelectPart: (partId: string) => void
  position?: [number, number, number]
  children: (highlight: boolean) => React.ReactNode
}) {
  const { hovered, bind } = useHoverCursor()
  const isSelected = selectedPartId === id
  return (
    <group
      position={position}
      {...bind}
      onClick={(e) => {
        e.stopPropagation()
        onSelectPart(id)
      }}
    >
      {children(hovered || isSelected)}
    </group>
  )
}

function DioramaScene({
  selectedPartId,
  onSelectPart,
  exploded,
  isPumpOn,
  isAlarmActive,
  showLabels,
  overlayRef,
}: Omit<SmartWaterFilter3DProps, 'cameraResetKey'> & {
  overlayRef: React.RefObject<HTMLDivElement | null>
}) {
  const electronicsGroupRef = useRef<THREE.Group | null>(null)
  const filterLayerRefs = useRef<(THREE.Group | null)[]>([])
  const inputWaterRef = useRef<THREE.Mesh | null>(null)
  const outputWaterRef = useRef<THREE.Mesh | null>(null)

  const layerBaseY = useMemo(() => {
    // Bottom-to-top inside filter cylinder (y=1.06 to y=2.14)
    const reversed = [...FILTER_LAYERS].reverse()
    let cursor = 1.04
    const map: Record<string, number> = {}
    for (const l of reversed) {
      map[l.partId] = cursor + l.height / 2
      cursor += l.height
    }
    return map
  }, [])

  useFrame((state, delta) => {
    const t = Math.min(1, delta * 5.5)

    // Smooth exploded electronics deck lift
    if (electronicsGroupRef.current) {
      const targetY = exploded ? 0.36 : 0
      electronicsGroupRef.current.position.y = THREE.MathUtils.lerp(
        electronicsGroupRef.current.position.y,
        targetY,
        t,
      )
    }

    // Smooth exploded 6-layer filter separation
    FILTER_LAYERS.forEach((layer, idx) => {
      const grp = filterLayerRefs.current[idx]
      if (!grp) return
      // idx 0 is top (Busa Atas), idx 5 is bottom (Kapas)
      const spreadOffset = exploded ? (2.5 - idx) * 0.22 + 0.45 : 0
      const base = layerBaseY[layer.partId]
      grp.position.y = THREE.MathUtils.lerp(grp.position.y, base + spreadOffset, t)
    })

    // Subtle water level pulse when pump is active
    const wave = isPumpOn ? Math.sin(state.clock.elapsedTime * 2.2) * 0.05 : 0
    if (inputWaterRef.current) {
      const targetScale = isPumpOn ? 0.85 + wave : 0.45
      inputWaterRef.current.scale.y = THREE.MathUtils.lerp(inputWaterRef.current.scale.y, targetScale, t * 0.4)
    }
    if (outputWaterRef.current) {
      const targetScale = isPumpOn ? 0.78 - wave * 0.6 : 0.48
      outputWaterRef.current.scale.y = THREE.MathUtils.lerp(outputWaterRef.current.scale.y, targetScale, t * 0.35)
    }
  })

  const hoseBucketToPump = useMemo<[number, number, number][]>(
    () => [
      [2.1, 0.75, -0.25],
      [1.85, 1.08, -0.25],
      [1.25, 1.12, -0.22],
      [0.62, 1.06, -0.22],
    ],
    [],
  )

  const hosePumpToTower = useMemo<[number, number, number][]>(
    () => [
      [0.45, 1.15, -0.22],
      [0.72, 1.85, -0.32],
      [0.66, 2.75, -0.42],
      [0.36, 3.18, -0.45],
    ],
    [],
  )

  const hoseTowerToFilter = useMemo<[number, number, number][]>(
    () => [
      [0.06, 2.34, -0.42],
      [-0.3, 2.26, -0.34],
      [-0.62, 2.18, -0.26],
    ],
    [],
  )

  const hoseFilterToOutput = useMemo<[number, number, number][]>(
    () => [
      [-0.72, 0.96, -0.2],
      [-0.86, 0.88, 0.02],
      [-1.02, 0.8, 0.24],
    ],
    [],
  )

  const pins: { id: string; pos: [number, number, number] }[] = [
    { id: 'hcsr04', pos: [0.22, 3.45, -0.45] },
    { id: 'tds-input', pos: [-0.08, 2.95, -0.45] },
    { id: 'layer-2-charcoal', pos: [-1.15, exploded ? 2.45 : 1.85, -0.25] },
    { id: 'tds-output', pos: [-1.42, 0.65, 0.28] },
    { id: 'esp32', pos: [0.55, exploded ? 1.55 : 1.18, 0.32] },
    { id: 'pump', pos: [0.45, exploded ? 1.62 : 1.25, -0.22] },
    { id: 'bucket', pos: [2.1, 1.02, -0.25] },
  ]

  return (
    <group>
      {/* Black Wooden Diorama Baseboard */}
      <mesh position={[0, 0.04, 0]} receiveShadow castShadow>
        <boxGeometry args={[3.15, 0.08, 2.05]} />
        <meshStandardMaterial color="#181C22" roughness={0.85} metalness={0.05} />
      </mesh>

      {/* Perimeter Popsicle-Stick Fences */}
      <PopsicleFence position={[-1.54, 0.08, 0.55]} length={0.85} rotationY={Math.PI / 2} />
      <PopsicleFence position={[-1.12, 0.08, 0.99]} length={0.85} rotationY={0} />
      <PopsicleFence position={[1.54, 0.08, 0.52]} length={0.9} rotationY={-Math.PI / 2} />
      <PopsicleFence position={[1.15, 0.08, 0.99]} length={0.78} rotationY={0} />

      {/* Slatted Popsicle-Stick Electronics Cabin (Bottom-Right) */}
      <group position={[0.55, 0.08, 0.28]}>
        <mesh position={[0, 0.38, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.92, 0.76, 0.86]} />
          <meshStandardMaterial color="#1E242B" roughness={0.9} />
        </mesh>
        {/* Horizontal popsicle slats */}
        {[0.08, 0.2, 0.32, 0.44, 0.56, 0.68].map((y, idx) => (
          <group key={idx}>
            <mesh position={[0, y, 0.44]} castShadow>
              <boxGeometry args={[0.96, 0.075, 0.022]} />
              <meshStandardMaterial color="#D8B07C" roughness={0.78} />
            </mesh>
            <mesh position={[0.47, y, 0]} castShadow>
              <boxGeometry args={[0.022, 0.075, 0.9]} />
              <meshStandardMaterial color="#CFA56E" roughness={0.78} />
            </mesh>
          </group>
        ))}
        {/* Top wooden deck plate */}
        <mesh position={[0, 0.77, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.05, 0.04, 1.02]} />
          <meshStandardMaterial color="#DFBA88" roughness={0.75} />
        </mesh>
        {/* Upper deck guardrails */}
        <PopsicleFence position={[0, 0.79, -0.5]} length={1.05} height={0.26} />
        <PopsicleFence position={[0.51, 0.79, 0]} length={1.0} rotationY={Math.PI / 2} height={0.26} />
      </group>

      {/* Miniature Wooden Staircase (Signature Detail from Real Prototype) */}
      <group position={[-0.08, 0.08, 0.56]} rotation={[0, -0.35, 0]}>
        {Array.from({ length: 10 }).map((_, i) => (
          <mesh key={i} position={[i * 0.055 - 0.22, i * 0.075 + 0.04, 0]} castShadow>
            <boxGeometry args={[0.09, 0.022, 0.24]} />
            <meshStandardMaterial color="#D9B382" roughness={0.78} />
          </mesh>
        ))}
        <mesh position={[0.03, 0.4, 0.11]} rotation={[0, 0, 0.92]} castShadow>
          <boxGeometry args={[0.96, 0.03, 0.025]} />
          <meshStandardMaterial color="#C69A62" roughness={0.8} />
        </mesh>
        <mesh position={[0.03, 0.4, -0.11]} rotation={[0, 0, 0.92]} castShadow>
          <boxGeometry args={[0.96, 0.03, 0.025]} />
          <meshStandardMaterial color="#C69A62" roughness={0.8} />
        </mesh>
      </group>

      {/* Electronics Deck Components (Liftable in Exploded View) */}
      <group ref={electronicsGroupRef}>
        {/* ESP32-WROOM-32 */}
        <ClickablePart id="esp32" selectedPartId={selectedPartId} onSelectPart={onSelectPart} position={[0.56, 0.92, 0.34]}>
          {(hi) => (
            <group>
              <mesh castShadow>
                <boxGeometry args={[0.38, 0.04, 0.22]} />
                <meshStandardMaterial
                  color={hi ? '#2563EB' : '#1E293B'}
                  emissive={hi ? '#0B6E8C' : '#000000'}
                  emissiveIntensity={hi ? 0.5 : 0}
                  roughness={0.45}
                />
              </mesh>
              {/* Metallic WROOM shield */}
              <mesh position={[0.09, 0.035, 0]} castShadow>
                <boxGeometry args={[0.14, 0.035, 0.14]} />
                <meshStandardMaterial color="#CBD5E1" metalness={0.85} roughness={0.25} />
              </mesh>
              {/* Micro USB */}
              <mesh position={[-0.19, 0.02, 0]}>
                <boxGeometry args={[0.04, 0.025, 0.07]} />
                <meshStandardMaterial color="#94A3B8" metalness={0.8} roughness={0.3} />
              </mesh>
            </group>
          )}
        </ClickablePart>

        {/* Relay Module */}
        <ClickablePart id="relay" selectedPartId={selectedPartId} onSelectPart={onSelectPart} position={[0.22, 0.93, 0.16]}>
          {(hi) => (
            <group>
              <mesh castShadow>
                <boxGeometry args={[0.22, 0.03, 0.16]} />
                <meshStandardMaterial color="#14532D" roughness={0.5} />
              </mesh>
              <mesh position={[0.02, 0.07, 0]} castShadow>
                <boxGeometry args={[0.13, 0.11, 0.11]} />
                <meshStandardMaterial
                  color={hi ? '#38BDF8' : '#0284C7'}
                  emissive={hi || isPumpOn ? '#0284C7' : '#000000'}
                  emissiveIntensity={hi ? 0.6 : isPumpOn ? 0.25 : 0}
                  roughness={0.35}
                />
              </mesh>
            </group>
          )}
        </ClickablePart>

        {/* DC Water Pump */}
        <ClickablePart id="pump" selectedPartId={selectedPartId} onSelectPart={onSelectPart} position={[0.48, 1.03, -0.22]}>
          {(hi) => (
            <group rotation={[0, 0, Math.PI / 2]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.12, 0.12, 0.28, 20]} />
                <meshStandardMaterial
                  color={hi ? '#BAE6FD' : '#E2E8F0'}
                  emissive={hi ? '#0B6E8C' : '#000000'}
                  emissiveIntensity={hi ? 0.45 : 0}
                  roughness={0.35}
                />
              </mesh>
              <mesh position={[0, 0.17, 0]}>
                <cylinderGeometry args={[0.038, 0.038, 0.08, 12]} />
                <meshStandardMaterial color="#94A3B8" roughness={0.4} />
              </mesh>
              <mesh position={[0.11, -0.05, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.035, 0.035, 0.08, 12]} />
                <meshStandardMaterial color="#94A3B8" roughness={0.4} />
              </mesh>
            </group>
          )}
        </ClickablePart>

        {/* Buzzer */}
        <ClickablePart id="buzzer" selectedPartId={selectedPartId} onSelectPart={onSelectPart} position={[0.82, 0.94, 0.42]}>
          {(hi) => (
            <mesh castShadow>
              <cylinderGeometry args={[0.065, 0.065, 0.08, 16]} />
              <meshStandardMaterial
                color={isAlarmActive ? '#DC2626' : hi ? '#475569' : '#0F172A'}
                emissive={isAlarmActive ? '#EF4444' : hi ? '#0B6E8C' : '#000000'}
                emissiveIntensity={isAlarmActive ? 0.9 : hi ? 0.4 : 0}
                roughness={0.4}
              />
            </mesh>
          )}
        </ClickablePart>

        {/* Status LED */}
        <ClickablePart id="led" selectedPartId={selectedPartId} onSelectPart={onSelectPart} position={[0.86, 0.94, 0.16]}>
          {(hi) => (
            <mesh castShadow>
              <sphereGeometry args={[0.042, 16, 16]} />
              <meshStandardMaterial
                color={isPumpOn ? '#22C55E' : '#64748B'}
                emissive={isPumpOn ? '#22C55E' : hi ? '#0B6E8C' : '#000000'}
                emissiveIntensity={isPumpOn ? 1.4 : hi ? 0.5 : 0}
                roughness={0.2}
              />
            </mesh>
          )}
        </ClickablePart>
      </group>

      {/* Tall Black Central Tower + Input Water Glass */}
      <group position={[0.22, 0.08, -0.45]}>
        {/* Tower Pillar */}
        <mesh position={[0, 1.08, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.24, 2.16, 0.24]} />
          <meshStandardMaterial color="#1A1E24" roughness={0.82} />
        </mesh>
        {/* Top Platform & Guardrail */}
        <mesh position={[0, 2.18, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.62, 0.05, 0.62]} />
          <meshStandardMaterial color="#DFBA88" roughness={0.76} />
        </mesh>
        <PopsicleFence position={[0, 2.2, 0.3]} length={0.62} height={0.22} />
        <PopsicleFence position={[0, 2.2, -0.3]} length={0.62} height={0.22} />
        <PopsicleFence position={[-0.3, 2.2, 0]} length={0.62} rotationY={Math.PI / 2} height={0.22} />
        <PopsicleFence position={[0.3, 2.2, 0]} length={0.62} rotationY={Math.PI / 2} height={0.22} />

        {/* Input Dirty Water Glass */}
        <ClickablePart id="input-glass" selectedPartId={selectedPartId} onSelectPart={onSelectPart} position={[0, 2.66, 0]}>
          {(hi) => (
            <group>
              <mesh castShadow>
                <cylinderGeometry args={[0.24, 0.21, 0.92, 28, 1, true]} />
                <meshPhysicalMaterial
                  color={hi ? '#FDE68A' : '#E2F1F8'}
                  transparent
                  opacity={0.35}
                  roughness={0.08}
                  metalness={0.05}
                  side={THREE.DoubleSide}
                />
              </mesh>
              {/* Murky Dirty Water Inside */}
              <mesh ref={inputWaterRef} position={[0, -0.14, 0]}>
                <cylinderGeometry args={[0.215, 0.195, 0.62, 24]} />
                <meshStandardMaterial color="#8B5A2B" transparent opacity={0.82} roughness={0.35} />
              </mesh>
            </group>
          )}
        </ClickablePart>

        {/* Wooden Lattice Lid + HC-SR04 Ultrasonic Sensor */}
        <mesh position={[0, 3.15, 0]} castShadow>
          <cylinderGeometry args={[0.26, 0.26, 0.04, 24]} />
          <meshStandardMaterial color="#D9B382" roughness={0.78} />
        </mesh>
        <ClickablePart id="hcsr04" selectedPartId={selectedPartId} onSelectPart={onSelectPart} position={[0, 3.21, 0]}>
          {(hi) => (
            <group>
              <mesh castShadow>
                <boxGeometry args={[0.24, 0.04, 0.12]} />
                <meshStandardMaterial
                  color={hi ? '#38BDF8' : '#0369A1'}
                  emissive={hi ? '#0284C7' : '#000000'}
                  emissiveIntensity={hi ? 0.6 : 0}
                />
              </mesh>
              <mesh position={[-0.065, -0.04, 0]}>
                <cylinderGeometry args={[0.038, 0.038, 0.06, 16]} />
                <meshStandardMaterial color="#CBD5E1" metalness={0.85} roughness={0.2} />
              </mesh>
              <mesh position={[0.065, -0.04, 0]}>
                <cylinderGeometry args={[0.038, 0.038, 0.06, 16]} />
                <meshStandardMaterial color="#CBD5E1" metalness={0.85} roughness={0.2} />
              </mesh>
            </group>
          )}
        </ClickablePart>

        {/* TDS Input Probe */}
        <ClickablePart id="tds-input" selectedPartId={selectedPartId} onSelectPart={onSelectPart} position={[-0.09, 2.75, 0.05]}>
          {(hi) => (
            <group>
              <mesh>
                <cylinderGeometry args={[0.024, 0.024, 0.42, 12]} />
                <meshStandardMaterial
                  color={hi ? '#F59E0B' : '#1E293B'}
                  emissive={hi ? '#D97706' : '#000000'}
                  emissiveIntensity={hi ? 0.6 : 0}
                />
              </mesh>
              <mesh position={[-0.01, -0.24, 0]}>
                <cylinderGeometry args={[0.006, 0.006, 0.12, 8]} />
                <meshStandardMaterial color="#E2E8F0" metalness={0.9} roughness={0.2} />
              </mesh>
              <mesh position={[0.01, -0.24, 0]}>
                <cylinderGeometry args={[0.006, 0.006, 0.12, 8]} />
                <meshStandardMaterial color="#E2E8F0" metalness={0.9} roughness={0.2} />
              </mesh>
            </group>
          )}
        </ClickablePart>

        {/* DS18B20 Input Probe */}
        <ClickablePart id="ds18b20-input" selectedPartId={selectedPartId} onSelectPart={onSelectPart} position={[0.09, 2.72, -0.05]}>
          {(hi) => (
            <group>
              <mesh>
                <cylinderGeometry args={[0.018, 0.018, 0.36, 12]} />
                <meshStandardMaterial color="#0F172A" />
              </mesh>
              <mesh position={[0, -0.22, 0]}>
                <cylinderGeometry args={[0.02, 0.02, 0.14, 12]} />
                <meshStandardMaterial
                  color={hi ? '#38BDF8' : '#CBD5E1'}
                  metalness={0.9}
                  roughness={0.2}
                />
              </mesh>
            </group>
          )}
        </ClickablePart>
      </group>

      {/* Middle-Left 6-Layer Filtration Stand & Cylinder */}
      <group position={[-0.72, 0.08, -0.25]}>
        {/* 4 Black Stand Legs */}
        {[
          [-0.22, -0.22],
          [0.22, -0.22],
          [-0.22, 0.22],
          [0.22, 0.22],
        ].map(([lx, lz], i) => (
          <mesh key={i} position={[lx, 0.44, lz]} castShadow>
            <boxGeometry args={[0.06, 0.88, 0.06]} />
            <meshStandardMaterial color="#1A1E24" roughness={0.85} />
          </mesh>
        ))}
        {/* Criss-Cross Popsicle Platform */}
        <mesh position={[0, 0.89, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.64, 0.06, 0.64]} />
          <meshStandardMaterial color="#DFBA88" roughness={0.78} />
        </mesh>

        {/* Transparent Outer Filter Bottle */}
        <mesh position={[0, 1.54, 0]}>
          <cylinderGeometry args={[0.28, 0.28, 1.18, 32, 1, true]} />
          <meshPhysicalMaterial
            color="#E2F1F8"
            transparent
            opacity={exploded ? 0.14 : 0.34}
            roughness={0.1}
            metalness={0.05}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* 6 Distinct Clickable Filter Media Layers */}
        {FILTER_LAYERS.map((layer, idx) => (
          <group
            key={layer.partId}
            ref={(el) => {
              filterLayerRefs.current[idx] = el
            }}
            position={[0, layerBaseY[layer.partId], 0]}
          >
            <ClickablePart
              id={layer.partId}
              selectedPartId={selectedPartId}
              onSelectPart={onSelectPart}
            >
              {(hi) => (
                <mesh castShadow receiveShadow>
                  <cylinderGeometry args={[0.255, 0.255, layer.height - 0.008, 28]} />
                  <meshStandardMaterial
                    color={layer.colorHex}
                    emissive={hi ? '#0B6E8C' : '#000000'}
                    emissiveIntensity={hi ? 0.55 : 0}
                    roughness={layer.order === 2 ? 0.92 : 0.82}
                  />
                </mesh>
              )}
            </ClickablePart>
          </group>
        ))}
      </group>

      {/* Bottom-Left Clean Output Glass + Dual Output Probes */}
      <group position={[-1.05, 0.08, 0.28]}>
        <ClickablePart id="output-glass" selectedPartId={selectedPartId} onSelectPart={onSelectPart} position={[0, 0.38, 0]}>
          {(hi) => (
            <group>
              <mesh castShadow>
                <cylinderGeometry args={[0.24, 0.21, 0.76, 28, 1, true]} />
                <meshPhysicalMaterial
                  color={hi ? '#7DD3FC' : '#E2F1F8'}
                  transparent
                  opacity={0.35}
                  roughness={0.08}
                  side={THREE.DoubleSide}
                />
              </mesh>
              {/* Crystal Clear Purified Water */}
              <mesh ref={outputWaterRef} position={[0, -0.1, 0]}>
                <cylinderGeometry args={[0.215, 0.195, 0.5, 24]} />
                <meshPhysicalMaterial
                  color="#38BDF8"
                  transparent
                  opacity={0.62}
                  roughness={0.12}
                  metalness={0.05}
                />
              </mesh>
            </group>
          )}
        </ClickablePart>

        {/* TDS Output Probe */}
        <ClickablePart id="tds-output" selectedPartId={selectedPartId} onSelectPart={onSelectPart} position={[-0.08, 0.48, 0.05]}>
          {(hi) => (
            <group>
              <mesh>
                <cylinderGeometry args={[0.022, 0.022, 0.36, 12]} />
                <meshStandardMaterial
                  color={hi ? '#0EA5E9' : '#1E293B'}
                  emissive={hi ? '#0B6E8C' : '#000000'}
                  emissiveIntensity={hi ? 0.6 : 0}
                />
              </mesh>
              <mesh position={[0, -0.21, 0]}>
                <cylinderGeometry args={[0.008, 0.008, 0.1, 8]} />
                <meshStandardMaterial color="#E2E8F0" metalness={0.9} roughness={0.2} />
              </mesh>
            </group>
          )}
        </ClickablePart>

        {/* DS18B20 Output Probe */}
        <ClickablePart id="ds18b20-output" selectedPartId={selectedPartId} onSelectPart={onSelectPart} position={[0.08, 0.46, -0.04]}>
          {(hi) => (
            <group>
              <mesh>
                <cylinderGeometry args={[0.017, 0.017, 0.32, 12]} />
                <meshStandardMaterial color="#0F172A" />
              </mesh>
              <mesh position={[0, -0.19, 0]}>
                <cylinderGeometry args={[0.019, 0.019, 0.12, 12]} />
                <meshStandardMaterial
                  color={hi ? '#38BDF8' : '#CBD5E1'}
                  metalness={0.9}
                  roughness={0.2}
                />
              </mesh>
            </group>
          )}
        </ClickablePart>
      </group>

      {/* External Dirty Water Bucket (Right Side) */}
      <ClickablePart id="bucket" selectedPartId={selectedPartId} onSelectPart={onSelectPart} position={[2.1, 0.42, -0.25]}>
        {(hi) => (
          <group>
            <mesh castShadow receiveShadow>
              <cylinderGeometry args={[0.38, 0.32, 0.82, 28]} />
              <meshStandardMaterial
                color={hi ? '#FEF3C7' : '#F1F5F9'}
                emissive={hi ? '#D97706' : '#000000'}
                emissiveIntensity={hi ? 0.25 : 0}
                roughness={0.55}
              />
            </mesh>
            {/* Red accent band matching real bucket */}
            <mesh position={[0, 0.08, 0]}>
              <cylinderGeometry args={[0.365, 0.352, 0.18, 28, 1, true]} />
              <meshStandardMaterial color="#991B1B" roughness={0.5} />
            </mesh>
            {/* Dirty water surface */}
            <mesh position={[0, 0.36, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.35, 24]} />
              <meshStandardMaterial color="#7C4A1F" roughness={0.3} />
            </mesh>
          </group>
        )}
      </ClickablePart>

      {/* 4 Clear Vinyl Hoses with Animated Water Flow */}
      <AnimatedWaterHose points={hoseBucketToPump} isPumpOn={isPumpOn} color="#B45309" />
      <AnimatedWaterHose points={hosePumpToTower} isPumpOn={isPumpOn} color="#B45309" />
      <AnimatedWaterHose points={hoseTowerToFilter} isPumpOn={isPumpOn} color="#92400E" />
      <AnimatedWaterHose points={hoseFilterToOutput} isPumpOn={isPumpOn} color="#0EA5E9" />

      {/* Interactive 3D Floating Pin Labels */}
      {showLabels &&
        pins.map((pin) => {
          const spec = COMPONENT_SPECS[pin.id]
          const isSelected = selectedPartId === pin.id
          return (
            <Html
              key={pin.id}
              portal={overlayRef as React.RefObject<HTMLElement>}
              position={pin.pos}
              center
              distanceFactor={6.5}
            >
              <button
                type="button"
                onClick={() => onSelectPart(pin.id)}
                className={`pointer-events-auto whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-medium tracking-tight transition-colors ${
                  isSelected
                    ? 'bg-[#0C6E83] text-white ring-1 ring-white/80'
                    : 'bg-[#101418]/85 text-[#F4F5F3] ring-1 ring-white/15 hover:bg-[#0C6E83]'
                }`}
              >
                {spec.shortLabel}
              </button>
            </Html>
          )
        })}
    </group>
  )
}

export function SmartWaterFilter3D(props: SmartWaterFilter3DProps) {
  const overlayRef = useRef<HTMLDivElement | null>(null)

  return (
    <div
      data-lenis-prevent
      className="relative h-full w-full overflow-hidden rounded-xl bg-[#101418]"
    >
      <Canvas
        shadows="percentage"
        dpr={[1, 2]}
        camera={{ position: DEFAULT_CAMERA_POS, fov: 40, near: 0.1, far: 60 }}
        onPointerMissed={() => props.onSelectPart(null)}
      >
        <color attach="background" args={['#101418']} />
        <ambientLight intensity={0.45} />
        <directionalLight
          position={[5, 8, 5]}
          intensity={1.6}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        <directionalLight position={[-4, 5, -3]} intensity={0.6} color="#BAE6FD" />

        <Environment resolution={256}>
          <Lightformer form="rect" intensity={1.8} position={[0, 6, 4]} scale={[10, 3, 1]} color="#F8FAFC" />
          <Lightformer form="circle" intensity={1.1} position={[-5, 3, -2]} scale={4} color="#7DD3FC" />
          <Lightformer form="rect" intensity={0.8} position={[5, 2, -2]} scale={[6, 2, 1]} color="#FDE68A" />
        </Environment>

        <DioramaScene
          selectedPartId={props.selectedPartId}
          onSelectPart={props.onSelectPart}
          exploded={props.exploded}
          isPumpOn={props.isPumpOn}
          isAlarmActive={props.isAlarmActive}
          showLabels={props.showLabels}
          overlayRef={overlayRef}
        />

        <ContactShadows
          position={[0, 0.002, 0]}
          opacity={0.55}
          scale={10}
          blur={2.2}
          far={4}
          frames={1}
        />

        <CameraController
          selectedPartId={props.selectedPartId}
          cameraResetKey={props.cameraResetKey}
        />
      </Canvas>
      <div
        ref={overlayRef}
        className="pointer-events-none absolute inset-0 overflow-hidden"
      />
    </div>
  )
}
