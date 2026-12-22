import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { ContactShadows, Environment, Html, Lightformer, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { COMPONENT_SPECS, FILTER_LAYERS } from '../data/projectData'
import { createStudioTextures } from './three/proceduralTextures'
import {
  BuzzerModule,
  DCWaterPump,
  DS18B20Probe,
  ESP32Board,
  HCSR04Module,
  JumperWire,
  RelayModule,
  StatusLED,
  TDSProbe,
} from './three/ElectronicModules'
import {
  AnimatedWaterHose,
  ExternalBucketModel,
  FilterMediaLayer,
  LatheGlassVessel,
  PopsicleFence,
  RibbedFilterBottle,
} from './three/DioramaStructure'

export interface SmartWaterFilter3DProps {
  selectedPartId: string | null
  onSelectPart: (partId: string | null) => void
  exploded: boolean
  isPumpOn: boolean
  isAlarmActive: boolean
  showLabels: boolean
  cameraResetKey: number
}

const DEFAULT_CAMERA_POS: [number, number, number] = [3.75, 2.75, 3.95]
const MOBILE_CAMERA_POS: [number, number, number] = [4.65, 3.25, 4.95]
const DEFAULT_CAMERA_TARGET: [number, number, number] = [0.05, 1.38, -0.1]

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
  const { camera, size } = useThree()
  const controlsRef = useRef<OrbitControlsImpl | null>(null)
  const isCompact = size.width < 640
  const hasAdjustedMobileInit = useRef(false)
  const animState = useRef<{
    active: boolean
    pos: THREE.Vector3
    target: THREE.Vector3
  }>({
    active: false,
    pos: new THREE.Vector3(...DEFAULT_CAMERA_POS),
    target: new THREE.Vector3(...DEFAULT_CAMERA_TARGET),
  })

  // Pull camera slightly back on narrow portrait viewports so full diorama + bucket fit
  useEffect(() => {
    if (hasAdjustedMobileInit.current || selectedPartId) return
    hasAdjustedMobileInit.current = true
    if (isCompact) {
      camera.position.set(...MOBILE_CAMERA_POS)
      camera.updateProjectionMatrix()
    }
  }, [isCompact, camera, selectedPartId])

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
      animState.current.pos.set(...(isCompact ? MOBILE_CAMERA_POS : DEFAULT_CAMERA_POS))
      animState.current.target.set(...DEFAULT_CAMERA_TARGET)
      animState.current.active = true
    }
  }, [cameraResetKey, isCompact])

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
      dampingFactor={0.07}
      target={DEFAULT_CAMERA_TARGET}
      minDistance={1.5}
      maxDistance={9.5}
      maxPolarAngle={Math.PI / 2 - 0.03}
      onStart={() => {
        animState.current.active = false
      }}
    />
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
  const textures = useMemo(() => createStudioTextures(), [])
  useEffect(() => {
    return () => {
      textures.dispose()
    }
  }, [textures])

  const electronicsGroupRef = useRef<THREE.Group | null>(null)
  const filterLayerRefs = useRef<(THREE.Group | null)[]>([])
  const inputWaterRef = useRef<THREE.Mesh | null>(null)
  const outputWaterRef = useRef<THREE.Mesh | null>(null)

  const layerBaseY = useMemo(() => {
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

    if (electronicsGroupRef.current) {
      const targetY = exploded ? 0.36 : 0
      electronicsGroupRef.current.position.y = THREE.MathUtils.lerp(
        electronicsGroupRef.current.position.y,
        targetY,
        t,
      )
    }

    FILTER_LAYERS.forEach((layer, idx) => {
      const grp = filterLayerRefs.current[idx]
      if (!grp) return
      const spreadOffset = exploded ? (2.5 - idx) * 0.22 + 0.45 : 0
      const base = layerBaseY[layer.partId]
      grp.position.y = THREE.MathUtils.lerp(grp.position.y, base + spreadOffset, t)
    })

    const wave = isPumpOn ? Math.sin(state.clock.elapsedTime * 2.2) * 0.04 : 0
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
      [1.82, 1.06, -0.25],
      [1.22, 1.1, -0.22],
      [0.64, 1.03, -0.22],
    ],
    [],
  )

  const hosePumpToTower = useMemo<[number, number, number][]>(
    () => [
      [0.44, 1.14, -0.22],
      [0.68, 1.85, -0.32],
      [0.64, 2.75, -0.42],
      [0.36, 3.16, -0.45],
    ],
    [],
  )

  const hoseTowerToFilter = useMemo<[number, number, number][]>(
    () => [
      [0.02, 2.34, -0.42],
      [-0.32, 2.26, -0.34],
      [-0.64, 2.18, -0.26],
    ],
    [],
  )

  const hoseFilterToOutput = useMemo<[number, number, number][]>(
    () => [
      [-0.72, 0.98, -0.2],
      [-0.86, 0.88, 0.02],
      [-1.02, 0.78, 0.24],
    ],
    [],
  )

  // Color-coded jumper wire looms matching ESP32 pins
  const wireEspToTower = useMemo<[number, number, number][]>(
    () => [
      [0.52, 0.92, 0.22],
      [0.34, 0.94, -0.15],
      [0.24, 1.65, -0.34],
      [0.24, 2.65, -0.36],
      [0.22, 3.24, -0.42],
    ],
    [],
  )

  const wireEspToTdsIn = useMemo<[number, number, number][]>(
    () => [
      [0.46, 0.92, 0.24],
      [0.28, 0.94, -0.12],
      [0.18, 1.65, -0.36],
      [0.14, 2.85, -0.38],
    ],
    [],
  )

  const wireEspToOutput = useMemo<[number, number, number][]>(
    () => [
      [0.42, 0.92, 0.32],
      [-0.1, 0.14, 0.36],
      [-0.68, 0.12, 0.34],
      [-1.08, 0.72, 0.3],
    ],
    [],
  )

  const wireRelayToPump = useMemo<[number, number, number][]>(
    () => [
      [0.28, 0.94, 0.1],
      [0.35, 0.96, -0.08],
      [0.44, 1.0, -0.2],
    ],
    [],
  )

  const pins: { id: string; pos: [number, number, number] }[] = [
    { id: 'hcsr04', pos: [0.22, 3.48, -0.45] },
    { id: 'tds-input', pos: [-0.08, 2.98, -0.45] },
    { id: 'layer-2-charcoal', pos: [-1.18, exploded ? 2.45 : 1.85, -0.25] },
    { id: 'tds-output', pos: [-1.42, 0.68, 0.28] },
    { id: 'esp32', pos: [0.56, exploded ? 1.56 : 1.18, 0.34] },
    { id: 'pump', pos: [0.46, exploded ? 1.64 : 1.26, -0.22] },
    { id: 'bucket', pos: [2.1, 1.06, -0.25] },
  ]

  return (
    <group>
      {/* Matte Studio Ground Plane for Real Cast Shadows */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.001, 0]} receiveShadow>
        <circleGeometry args={[12, 64]} />
        <meshStandardMaterial color="#0C1014" roughness={0.86} metalness={0.08} />
      </mesh>

      {/* Black Wooden Diorama Baseboard */}
      <mesh position={[0, 0.04, 0]} receiveShadow castShadow>
        <boxGeometry args={[3.16, 0.08, 2.06]} />
        <meshStandardMaterial map={textures.baseboard} roughness={0.78} metalness={0.08} />
      </mesh>

      {/* Perimeter Rounded Popsicle-Stick Fences */}
      <PopsicleFence position={[-1.54, 0.08, 0.55]} length={0.85} rotationY={Math.PI / 2} woodMap={textures.wood} />
      <PopsicleFence position={[-1.12, 0.08, 0.99]} length={0.85} rotationY={0} woodMap={textures.wood} />
      <PopsicleFence position={[1.54, 0.08, 0.52]} length={0.9} rotationY={-Math.PI / 2} woodMap={textures.wood} />
      <PopsicleFence position={[1.15, 0.08, 0.99]} length={0.78} rotationY={0} woodMap={textures.wood} />

      {/* Slatted Popsicle-Stick Electronics Cabin */}
      <group position={[0.55, 0.08, 0.28]}>
        <mesh position={[0, 0.38, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.92, 0.76, 0.86]} />
          <meshStandardMaterial map={textures.baseboard} roughness={0.85} />
        </mesh>
        {[0.08, 0.2, 0.32, 0.44, 0.56, 0.68].map((y, idx) => (
          <group key={idx}>
            <mesh position={[0, y, 0.44]} castShadow>
              <boxGeometry args={[0.96, 0.068, 0.018]} />
              <meshStandardMaterial map={textures.wood} color="#DFBA86" roughness={0.74} />
            </mesh>
            <mesh position={[0.47, y, 0]} castShadow>
              <boxGeometry args={[0.018, 0.068, 0.9]} />
              <meshStandardMaterial map={textures.wood} color="#D4AA72" roughness={0.74} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 0.77, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.06, 0.042, 1.02]} />
          <meshStandardMaterial map={textures.wood} color="#E3BF8C" roughness={0.72} />
        </mesh>
        <PopsicleFence position={[0, 0.79, -0.5]} length={1.05} height={0.26} woodMap={textures.wood} />
        <PopsicleFence position={[0.51, 0.79, 0]} length={1.0} rotationY={Math.PI / 2} height={0.26} woodMap={textures.wood} />
      </group>

      {/* Miniature Wooden Staircase */}
      <group position={[-0.08, 0.08, 0.56]} rotation={[0, -0.35, 0]}>
        {Array.from({ length: 10 }).map((_, i) => (
          <mesh key={i} position={[i * 0.055 - 0.22, i * 0.075 + 0.04, 0]} castShadow>
            <boxGeometry args={[0.09, 0.02, 0.24]} />
            <meshStandardMaterial map={textures.wood} color="#E1BC88" roughness={0.74} />
          </mesh>
        ))}
        <mesh position={[0.03, 0.4, 0.11]} rotation={[0, 0, 0.92]} castShadow>
          <boxGeometry args={[0.96, 0.028, 0.022]} />
          <meshStandardMaterial map={textures.wood} color="#CCA06A" roughness={0.78} />
        </mesh>
        <mesh position={[0.03, 0.4, -0.11]} rotation={[0, 0, 0.92]} castShadow>
          <boxGeometry args={[0.96, 0.028, 0.022]} />
          <meshStandardMaterial map={textures.wood} color="#CCA06A" roughness={0.78} />
        </mesh>
      </group>

      {/* Electronics Deck Sub-Assemblies (Liftable in Exploded View) */}
      <group ref={electronicsGroupRef}>
        <ClickablePart id="esp32" selectedPartId={selectedPartId} onSelectPart={onSelectPart} position={[0.56, 0.92, 0.34]}>
          {(hi) => <ESP32Board pcbMap={textures.pcb} highlight={hi} isPumpOn={isPumpOn} />}
        </ClickablePart>

        <ClickablePart id="relay" selectedPartId={selectedPartId} onSelectPart={onSelectPart} position={[0.22, 0.91, 0.16]}>
          {(hi) => <RelayModule highlight={hi} isPumpOn={isPumpOn} />}
        </ClickablePart>

        <ClickablePart id="pump" selectedPartId={selectedPartId} onSelectPart={onSelectPart} position={[0.48, 1.02, -0.22]}>
          {(hi) => <DCWaterPump highlight={hi} />}
        </ClickablePart>

        <ClickablePart id="buzzer" selectedPartId={selectedPartId} onSelectPart={onSelectPart} position={[0.84, 0.93, 0.42]}>
          {(hi) => <BuzzerModule highlight={hi} isAlarmActive={isAlarmActive} />}
        </ClickablePart>

        <ClickablePart id="led" selectedPartId={selectedPartId} onSelectPart={onSelectPart} position={[0.86, 0.94, 0.16]}>
          {(hi) => <StatusLED highlight={hi} isPumpOn={isPumpOn} />}
        </ClickablePart>
      </group>

      {/* Tall Black Central Tower + Input Water Glass */}
      <group position={[0.22, 0.08, -0.45]}>
        <mesh position={[0, 1.08, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.24, 2.16, 0.24]} />
          <meshStandardMaterial map={textures.baseboard} roughness={0.78} metalness={0.08} />
        </mesh>
        <mesh position={[0, 2.18, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.62, 0.05, 0.62]} />
          <meshStandardMaterial map={textures.wood} color="#E3BF8C" roughness={0.74} />
        </mesh>
        <PopsicleFence position={[0, 2.2, 0.3]} length={0.62} height={0.22} woodMap={textures.wood} />
        <PopsicleFence position={[0, 2.2, -0.3]} length={0.62} height={0.22} woodMap={textures.wood} />
        <PopsicleFence position={[-0.3, 2.2, 0]} length={0.62} rotationY={Math.PI / 2} height={0.22} woodMap={textures.wood} />
        <PopsicleFence position={[0.3, 2.2, 0]} length={0.62} rotationY={Math.PI / 2} height={0.22} woodMap={textures.wood} />

        {/* Input Dirty Water Glass (Thick-Walled Lathe Vessel) */}
        <ClickablePart id="input-glass" selectedPartId={selectedPartId} onSelectPart={onSelectPart} position={[0, 2.66, 0]}>
          {(hi) => (
            <group>
              <LatheGlassVessel
                topRadius={0.24}
                bottomRadius={0.21}
                height={0.92}
                highlight={hi}
                highlightColor="#FDE68A"
              />
              <mesh ref={inputWaterRef} position={[0, -0.13, 0]}>
                <cylinderGeometry args={[0.21, 0.19, 0.6, 28]} />
                <meshPhysicalMaterial
                  color="#7C4F26"
                  transparent
                  opacity={0.85}
                  roughness={0.18}
                  clearcoat={0.7}
                />
              </mesh>
            </group>
          )}
        </ClickablePart>

        {/* Wooden Lattice Lid + HC-SR04 Ultrasonic Sensor */}
        <mesh position={[0, 3.15, 0]} castShadow>
          <cylinderGeometry args={[0.26, 0.26, 0.04, 28]} />
          <meshStandardMaterial map={textures.wood} color="#DFBA86" roughness={0.76} />
        </mesh>
        <ClickablePart id="hcsr04" selectedPartId={selectedPartId} onSelectPart={onSelectPart} position={[0, 3.2, 0]}>
          {(hi) => <HCSR04Module highlight={hi} />}
        </ClickablePart>

        <ClickablePart id="tds-input" selectedPartId={selectedPartId} onSelectPart={onSelectPart} position={[-0.09, 2.75, 0.05]}>
          {(hi) => <TDSProbe highlight={hi} colorAccent="#F59E0B" />}
        </ClickablePart>

        <ClickablePart id="ds18b20-input" selectedPartId={selectedPartId} onSelectPart={onSelectPart} position={[0.09, 2.72, -0.05]}>
          {(hi) => <DS18B20Probe highlight={hi} />}
        </ClickablePart>
      </group>

      {/* Middle-Left 6-Layer Filtration Stand & Ribbed Bottle */}
      <group position={[-0.72, 0.08, -0.25]}>
        {[
          [-0.22, -0.22],
          [0.22, -0.22],
          [-0.22, 0.22],
          [0.22, 0.22],
        ].map(([lx, lz], i) => (
          <mesh key={i} position={[lx, 0.44, lz]} castShadow>
            <boxGeometry args={[0.06, 0.88, 0.06]} />
            <meshStandardMaterial map={textures.baseboard} roughness={0.8} />
          </mesh>
        ))}
        <mesh position={[0, 0.89, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.64, 0.06, 0.64]} />
          <meshStandardMaterial map={textures.wood} color="#E3BF8C" roughness={0.74} />
        </mesh>

        {/* Refractive Ribbed PET Filter Bottle */}
        <RibbedFilterBottle exploded={exploded} />

        {/* 6 Procedural PBR + Granular Instanced Filter Media Layers */}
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
                <FilterMediaLayer
                  order={layer.order}
                  height={layer.height}
                  highlight={hi}
                  textures={textures}
                />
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
              <LatheGlassVessel
                topRadius={0.24}
                bottomRadius={0.21}
                height={0.76}
                highlight={hi}
                highlightColor="#7DD3FC"
              />
              <mesh ref={outputWaterRef} position={[0, -0.1, 0]}>
                <cylinderGeometry args={[0.21, 0.19, 0.5, 28]} />
                <meshPhysicalMaterial
                  color="#38BDF8"
                  transparent
                  opacity={0.62}
                  roughness={0.08}
                  clearcoat={1}
                />
              </mesh>
            </group>
          )}
        </ClickablePart>

        <ClickablePart id="tds-output" selectedPartId={selectedPartId} onSelectPart={onSelectPart} position={[-0.08, 0.48, 0.05]}>
          {(hi) => <TDSProbe highlight={hi} colorAccent="#38BDF8" />}
        </ClickablePart>

        <ClickablePart id="ds18b20-output" selectedPartId={selectedPartId} onSelectPart={onSelectPart} position={[0.08, 0.46, -0.04]}>
          {(hi) => <DS18B20Probe highlight={hi} />}
        </ClickablePart>
      </group>

      {/* External Dirty Water Bucket */}
      <ClickablePart id="bucket" selectedPartId={selectedPartId} onSelectPart={onSelectPart} position={[2.1, 0.42, -0.25]}>
        {(hi) => <ExternalBucketModel highlight={hi} />}
      </ClickablePart>

      {/* 4 Clear Vinyl Hoses with Barbed Collars & Animated Water Flow */}
      <AnimatedWaterHose points={hoseBucketToPump} isPumpOn={isPumpOn} color="#B86B21" />
      <AnimatedWaterHose points={hosePumpToTower} isPumpOn={isPumpOn} color="#B86B21" />
      <AnimatedWaterHose points={hoseTowerToFilter} isPumpOn={isPumpOn} color="#92400E" />
      <AnimatedWaterHose points={hoseFilterToOutput} isPumpOn={isPumpOn} color="#38BDF8" />

      {/* Color-Coded Jumper Wire Looms */}
      <JumperWire points={wireEspToTower} color="#0284C7" />
      <JumperWire points={wireEspToTdsIn} color="#D97706" />
      <JumperWire points={wireEspToOutput} color="#0C6E83" />
      <JumperWire points={wireRelayToPump} color="#DC2626" />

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
                className={`pointer-events-auto whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-medium tracking-tight transition-colors sm:px-2.5 sm:py-1 sm:text-[11px] ${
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
      className="relative h-full w-full overflow-hidden rounded-xl bg-[#0D1116]"
    >
      <Canvas
        shadows="percentage"
        dpr={[1, 2]}
        camera={{ position: DEFAULT_CAMERA_POS, fov: 36, near: 0.1, far: 60 }}
        onPointerMissed={() => props.onSelectPart(null)}
      >
        <color attach="background" args={['#0D1116']} />
        <fog attach="fog" args={['#0D1116', 9, 20]} />

        {/* 3-Point Studio Lighting */}
        <ambientLight intensity={0.28} />
        <directionalLight
          position={[5.5, 8.5, 5.5]}
          intensity={1.9}
          color="#FFFBF2"
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-bias={-0.0004}
          shadow-camera-near={1}
          shadow-camera-far={22}
          shadow-camera-left={-4}
          shadow-camera-right={4}
          shadow-camera-top={4.5}
          shadow-camera-bottom={-1}
        />
        {/* Cool Studio Rim Light */}
        <directionalLight position={[-5, 5.5, -4]} intensity={0.95} color="#7DD3FC" />
        {/* Soft Fill Light */}
        <directionalLight position={[-3, 2, 5]} intensity={0.45} color="#E2E8F0" />

        {/* Studio Softbox HDRI Environment for Glass & Metal Reflections */}
        <Environment resolution={512}>
          <Lightformer form="rect" intensity={2.4} position={[0, 7, 3]} rotation={[Math.PI / 2.6, 0, 0]} scale={[12, 3.5, 1]} color="#F8FAFC" />
          <Lightformer form="rect" intensity={1.8} position={[-6, 3.5, 0]} rotation={[0, Math.PI / 2, 0]} scale={[6, 4, 1]} color="#BAE6FD" />
          <Lightformer form="rect" intensity={1.4} position={[6, 2.5, 2]} rotation={[0, -Math.PI / 2, 0]} scale={[6, 3, 1]} color="#FEF3C7" />
          <Lightformer form="ring" intensity={0.9} position={[0, 4, -6]} scale={5} color="#38BDF8" />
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
          opacity={0.65}
          scale={11}
          blur={1.8}
          far={4.5}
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
