import { useEffect, useMemo } from 'react'
import * as THREE from 'three'

export function ESP32Board({
  pcbMap,
  highlight,
  isPumpOn,
}: {
  pcbMap: THREE.CanvasTexture
  highlight: boolean
  isPumpOn: boolean
}) {
  const pinOffsets = useMemo(
    () => Array.from({ length: 15 }, (_, i) => -0.175 + i * 0.025),
    [],
  )

  return (
    <group>
      {/* Main 30-pin DevKit PCB */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.42, 0.024, 0.24]} />
        <meshStandardMaterial
          map={pcbMap}
          color={highlight ? '#60A5FA' : '#FFFFFF'}
          emissive={highlight ? '#0C6E83' : '#000000'}
          emissiveIntensity={highlight ? 0.45 : 0}
          roughness={0.42}
          metalness={0.18}
        />
      </mesh>

      {/* Gold Pin Headers (15 pins x 2 rows) */}
      {pinOffsets.map((x, idx) => (
        <group key={idx}>
          <mesh position={[x, -0.02, -0.1]}>
            <boxGeometry args={[0.009, 0.045, 0.009]} />
            <meshStandardMaterial color="#EAB308" metalness={0.9} roughness={0.22} />
          </mesh>
          <mesh position={[x, -0.02, 0.1]}>
            <boxGeometry args={[0.009, 0.045, 0.009]} />
            <meshStandardMaterial color="#EAB308" metalness={0.9} roughness={0.22} />
          </mesh>
        </group>
      ))}

      {/* ESP-WROOM-32 RF Shield Can */}
      <mesh position={[0.095, 0.028, 0]} castShadow>
        <boxGeometry args={[0.16, 0.032, 0.15]} />
        <meshStandardMaterial color="#D1D5DB" metalness={0.88} roughness={0.2} />
      </mesh>
      {/* PCB Meander Antenna Nose */}
      <mesh position={[0.19, 0.015, 0]}>
        <boxGeometry args={[0.035, 0.008, 0.14]} />
        <meshStandardMaterial color="#0F172A" roughness={0.6} />
      </mesh>

      {/* CP2102 USB-UART & Voltage Regulator ICs */}
      <mesh position={[-0.07, 0.02, 0]}>
        <boxGeometry args={[0.045, 0.014, 0.045]} />
        <meshStandardMaterial color="#111827" roughness={0.4} />
      </mesh>
      <mesh position={[-0.14, 0.02, -0.055]}>
        <boxGeometry args={[0.038, 0.016, 0.03]} />
        <meshStandardMaterial color="#111827" roughness={0.4} />
      </mesh>

      {/* Micro-USB Metallic Port */}
      <mesh position={[-0.205, 0.02, 0]} castShadow>
        <boxGeometry args={[0.046, 0.024, 0.074]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.88} roughness={0.25} />
      </mesh>

      {/* EN & BOOT Tactile Buttons */}
      <mesh position={[-0.165, 0.02, 0.068]}>
        <boxGeometry args={[0.026, 0.016, 0.022]} />
        <meshStandardMaterial color="#E2E8F0" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[-0.165, 0.02, -0.068]}>
        <boxGeometry args={[0.026, 0.016, 0.022]} />
        <meshStandardMaterial color="#E2E8F0" metalness={0.6} roughness={0.3} />
      </mesh>

      {/* Power Red LED & Telemetry Blue LED */}
      <mesh position={[-0.125, 0.018, 0.068]}>
        <boxGeometry args={[0.014, 0.01, 0.01]} />
        <meshStandardMaterial color="#EF4444" emissive="#EF4444" emissiveIntensity={1.6} />
      </mesh>
      <mesh position={[-0.095, 0.018, 0.068]}>
        <boxGeometry args={[0.014, 0.01, 0.01]} />
        <meshStandardMaterial
          color={isPumpOn ? '#38BDF8' : '#1E3A8A'}
          emissive="#38BDF8"
          emissiveIntensity={isPumpOn ? 1.8 : 0.35}
        />
      </mesh>
    </group>
  )
}

export function RelayModule({
  highlight,
  isPumpOn,
}: {
  highlight: boolean
  isPumpOn: boolean
}) {
  return (
    <group>
      {/* Green/Dark Relay Carrier PCB */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.26, 0.02, 0.17]} />
        <meshStandardMaterial color="#14532D" roughness={0.5} metalness={0.1} />
      </mesh>

      {/* Blue Songle 5V Relay Cube */}
      <mesh position={[-0.01, 0.065, 0]} castShadow>
        <boxGeometry args={[0.135, 0.11, 0.115]} />
        <meshStandardMaterial
          color={highlight ? '#38BDF8' : '#0369A1'}
          emissive={highlight ? '#0C6E83' : isPumpOn ? '#0284C7' : '#000000'}
          emissiveIntensity={highlight ? 0.55 : isPumpOn ? 0.22 : 0}
          roughness={0.32}
        />
      </mesh>

      {/* 3-Channel Green Screw Terminal Block (NO / COM / NC) */}
      <mesh position={[0.095, 0.04, 0]} castShadow>
        <boxGeometry args={[0.055, 0.062, 0.135]} />
        <meshStandardMaterial color="#15803D" roughness={0.45} />
      </mesh>
      {[-0.04, 0, 0.04].map((z, idx) => (
        <mesh key={idx} position={[0.095, 0.072, z]}>
          <cylinderGeometry args={[0.012, 0.012, 0.008, 12]} />
          <meshStandardMaterial color="#EAB308" metalness={0.88} roughness={0.25} />
        </mesh>
      ))}

      {/* Optocoupler & Status LED */}
      <mesh position={[-0.095, 0.02, 0.03]}>
        <boxGeometry args={[0.032, 0.018, 0.03]} />
        <meshStandardMaterial color="#0F172A" roughness={0.4} />
      </mesh>
      <mesh position={[-0.095, 0.018, -0.045]}>
        <boxGeometry args={[0.016, 0.012, 0.012]} />
        <meshStandardMaterial
          color={isPumpOn ? '#22C55E' : '#EF4444'}
          emissive={isPumpOn ? '#22C55E' : '#EF4444'}
          emissiveIntensity={isPumpOn ? 1.8 : 0.6}
        />
      </mesh>

      {/* 3-Pin Input Header (VCC / GND / IN) */}
      {[-0.025, 0, 0.025].map((z, idx) => (
        <mesh key={idx} position={[-0.125, 0.025, z]}>
          <boxGeometry args={[0.024, 0.008, 0.008]} />
          <meshStandardMaterial color="#EAB308" metalness={0.88} roughness={0.25} />
        </mesh>
      ))}
    </group>
  )
}

export function DCWaterPump({ highlight }: { highlight: boolean }) {
  return (
    <group rotation={[0, 0, Math.PI / 2]}>
      {/* Main Submersible Pump Shell */}
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[0.115, 0.115, 0.27, 28]} />
        <meshPhysicalMaterial
          color={highlight ? '#E0F2FE' : '#F1F5F9'}
          emissive={highlight ? '#0C6E83' : '#000000'}
          emissiveIntensity={highlight ? 0.35 : 0}
          roughness={0.28}
          clearcoat={0.5}
        />
      </mesh>
      {/* Impeller End Cap */}
      <mesh position={[0, -0.145, 0]} castShadow>
        <cylinderGeometry args={[0.122, 0.122, 0.035, 28]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.35} />
      </mesh>
      {/* Mounting Collar Ring */}
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.124, 0.124, 0.045, 28]} />
        <meshStandardMaterial color="#1E293B" roughness={0.7} />
      </mesh>
      {/* Axial Intake Nozzle + Barb */}
      <mesh position={[0, 0.175, 0]} castShadow>
        <cylinderGeometry args={[0.036, 0.04, 0.09, 16]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.2, 0]}>
        <torusGeometry args={[0.039, 0.006, 8, 16]} />
        <meshStandardMaterial color="#94A3B8" roughness={0.4} />
      </mesh>
      {/* Radial Outlet Nozzle */}
      <mesh position={[0.115, -0.055, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.034, 0.038, 0.085, 16]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.35} />
      </mesh>
    </group>
  )
}

export function HCSR04Module({ highlight }: { highlight: boolean }) {
  return (
    <group>
      {/* Blue Ultrasonic PCB */}
      <mesh castShadow>
        <boxGeometry args={[0.26, 0.022, 0.12]} />
        <meshStandardMaterial
          color={highlight ? '#38BDF8' : '#0369A1'}
          emissive={highlight ? '#0C6E83' : '#000000'}
          emissiveIntensity={highlight ? 0.55 : 0}
          roughness={0.38}
        />
      </mesh>
      {/* 4.000 MHz Quartz Crystal Can */}
      <mesh position={[0, 0.018, 0.02]}>
        <boxGeometry args={[0.055, 0.016, 0.024]} />
        <meshStandardMaterial color="#E2E8F0" metalness={0.85} roughness={0.22} />
      </mesh>
      {/* Dual Aluminum Transducer Cans Facing Down into Input Glass */}
      {[-0.072, 0.072].map((x, idx) => (
        <group key={idx} position={[x, -0.042, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.044, 0.044, 0.068, 24]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.88} roughness={0.22} />
          </mesh>
          {/* Recessed Acoustic Grille Cavity */}
          <mesh position={[0, -0.032, 0]}>
            <cylinderGeometry args={[0.034, 0.034, 0.01, 20]} />
            <meshStandardMaterial color="#1E293B" roughness={0.8} metalness={0.3} />
          </mesh>
        </group>
      ))}
      {/* 4-Pin Right-Angle Header */}
      {[-0.03, -0.01, 0.01, 0.03].map((x, i) => (
        <mesh key={i} position={[x, 0.02, -0.055]}>
          <boxGeometry args={[0.008, 0.026, 0.008]} />
          <meshStandardMaterial color="#EAB308" metalness={0.9} roughness={0.2} />
        </mesh>
      ))}
    </group>
  )
}

export function TDSProbe({ highlight, colorAccent }: { highlight: boolean; colorAccent: string }) {
  return (
    <group>
      {/* Waterproof Molded Plastic Body */}
      <mesh castShadow>
        <cylinderGeometry args={[0.026, 0.024, 0.4, 16]} />
        <meshStandardMaterial
          color={highlight ? colorAccent : '#1E293B'}
          emissive={highlight ? colorAccent : '#000000'}
          emissiveIntensity={highlight ? 0.55 : 0}
          roughness={0.45}
        />
      </mesh>
      {/* Cable Strain Relief Collar */}
      <mesh position={[0, 0.21, 0]}>
        <cylinderGeometry args={[0.015, 0.022, 0.04, 12]} />
        <meshStandardMaterial color="#0F172A" roughness={0.6} />
      </mesh>
      {/* Dual Stainless Electrodes */}
      {[-0.01, 0.01].map((x, idx) => (
        <mesh key={idx} position={[x, -0.245, 0]}>
          <cylinderGeometry args={[0.0055, 0.0055, 0.12, 10]} />
          <meshStandardMaterial color="#E2E8F0" metalness={0.94} roughness={0.14} />
        </mesh>
      ))}
    </group>
  )
}

export function DS18B20Probe({ highlight }: { highlight: boolean }) {
  return (
    <group>
      {/* Heat-Shrink Jacket */}
      <mesh>
        <cylinderGeometry args={[0.016, 0.016, 0.34, 14]} />
        <meshStandardMaterial color="#0F172A" roughness={0.65} />
      </mesh>
      {/* Stainless Waterproof Thermal Cap */}
      <mesh position={[0, -0.21, 0]} castShadow>
        <cylinderGeometry args={[0.021, 0.02, 0.15, 16]} />
        <meshStandardMaterial
          color={highlight ? '#7DD3FC' : '#D1D5DB'}
          emissive={highlight ? '#0C6E83' : '#000000'}
          emissiveIntensity={highlight ? 0.45 : 0}
          metalness={0.92}
          roughness={0.16}
        />
      </mesh>
      {/* Rounded Tip */}
      <mesh position={[0, -0.285, 0]}>
        <sphereGeometry args={[0.02, 16, 12]} />
        <meshStandardMaterial color="#D1D5DB" metalness={0.92} roughness={0.16} />
      </mesh>
    </group>
  )
}

export function BuzzerModule({
  highlight,
  isAlarmActive,
}: {
  highlight: boolean
  isAlarmActive: boolean
}) {
  return (
    <group>
      <mesh castShadow>
        <cylinderGeometry args={[0.068, 0.068, 0.075, 24]} />
        <meshStandardMaterial
          color={isAlarmActive ? '#DC2626' : highlight ? '#475569' : '#111827'}
          emissive={isAlarmActive ? '#EF4444' : highlight ? '#0C6E83' : '#000000'}
          emissiveIntensity={isAlarmActive ? 0.95 : highlight ? 0.45 : 0}
          roughness={0.35}
        />
      </mesh>
      {/* Acoustic Aperture Ring */}
      <mesh position={[0, 0.039, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.016, 0.026, 20]} />
        <meshStandardMaterial color="#94A3B8" roughness={0.4} />
      </mesh>
    </group>
  )
}

export function StatusLED({
  highlight,
  isPumpOn,
}: {
  highlight: boolean
  isPumpOn: boolean
}) {
  return (
    <group>
      {/* Diode Legs */}
      {[-0.014, 0.014].map((x, i) => (
        <mesh key={i} position={[x, -0.025, 0]}>
          <cylinderGeometry args={[0.004, 0.004, 0.05, 8]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.9} roughness={0.2} />
        </mesh>
      ))}
      {/* Epoxy Dome */}
      <mesh position={[0, 0.015, 0]} castShadow>
        <capsuleGeometry args={[0.032, 0.028, 8, 16]} />
        <meshPhysicalMaterial
          color={isPumpOn ? '#22C55E' : '#64748B'}
          emissive={isPumpOn ? '#22C55E' : highlight ? '#0C6E83' : '#000000'}
          emissiveIntensity={isPumpOn ? 1.5 : highlight ? 0.5 : 0}
          roughness={0.12}
          clearcoat={1}
        />
      </mesh>
    </group>
  )
}

export function JumperWire({
  points,
  color,
  radius = 0.009,
}: {
  points: [number, number, number][]
  color: string
  radius?: number
}) {
  const geo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)))
    return new THREE.TubeGeometry(curve, 28, radius, 8, false)
  }, [points, radius])

  useEffect(() => {
    return () => {
      geo.dispose()
    }
  }, [geo])

  return (
    <mesh geometry={geo} castShadow>
      <meshStandardMaterial color={color} roughness={0.55} />
    </mesh>
  )
}
