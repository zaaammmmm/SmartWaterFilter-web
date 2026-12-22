import { WIRING_NODES, type WiringNodeSpec, type WiringPinConnection } from '../data/projectData'

const SIGNAL_COLORS: Record<
  WiringPinConnection['signalType'],
  { stroke: string; label: string; dir: 'in' | 'out' | 'bi' }
> = {
  adc: { stroke: '#F59E0B', label: 'Analog ADC (12-bit)', dir: 'in' },
  onewire: { stroke: '#38BDF8', label: '1-Wire Digital', dir: 'bi' },
  digital_out: { stroke: '#22C55E', label: 'Digital Output', dir: 'out' },
  digital_in: { stroke: '#60A5FA', label: 'Digital Input', dir: 'in' },
  power: { stroke: '#94A3B8', label: 'Rail Daya', dir: 'out' },
}

export function resolveWiringPartId(partId: string | null): string | null {
  if (!partId) return null
  if (partId === 'pump') return 'relay'
  return WIRING_NODES.some((n) => n.partId === partId) ? partId : null
}

function ModuleFootprint({ partId, x, y }: { partId: string; x: number; y: number }) {
  switch (partId) {
    case 'tds-input':
    case 'tds-output':
      return (
        <g transform={`translate(${x}, ${y})`}>
          <rect x="0" y="2" width="22" height="16" rx="2" fill="#1E293B" stroke="#475569" strokeWidth="1" />
          <line x1="22" y1="7" x2="36" y2="7" stroke="#E2E8F0" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="22" y1="13" x2="36" y2="13" stroke="#E2E8F0" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="6" cy="10" r="2.2" fill="#F59E0B" />
        </g>
      )
    case 'ds18b20-input':
    case 'ds18b20-output':
      return (
        <g transform={`translate(${x}, ${y})`}>
          <rect x="0" y="6" width="12" height="8" rx="1.5" fill="#0F172A" stroke="#475569" strokeWidth="1" />
          <rect x="12" y="4" width="22" height="12" rx="5" fill="#CBD5E1" />
          <line x1="15" y1="8" x2="29" y2="8" stroke="#FFFFFF" strokeWidth="1" opacity="0.7" />
        </g>
      )
    case 'hcsr04':
      return (
        <g transform={`translate(${x}, ${y})`}>
          <rect x="0" y="0" width="38" height="20" rx="2.5" fill="#0369A1" stroke="#38BDF8" strokeWidth="0.9" />
          <circle cx="10" cy="10" r="6.5" fill="#CBD5E1" />
          <circle cx="10" cy="10" r="4.2" fill="#0F172A" />
          <circle cx="28" cy="10" r="6.5" fill="#CBD5E1" />
          <circle cx="28" cy="10" r="4.2" fill="#0F172A" />
        </g>
      )
    case 'relay':
      return (
        <g transform={`translate(${x}, ${y})`}>
          <rect x="0" y="1" width="18" height="18" rx="2" fill="#0284C7" stroke="#7DD3FC" strokeWidth="0.8" />
          <rect x="18" y="3" width="6" height="14" rx="1" fill="#15803D" />
          <line x1="24" y1="10" x2="30" y2="10" stroke="#94A3B8" strokeWidth="1.2" strokeDasharray="2 1" />
          <circle cx="35" cy="10" r="6" fill="#1E293B" stroke="#E2E8F0" strokeWidth="1.1" />
          <text x="35" y="13" textAnchor="middle" fontSize="8.5" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill="#F8FAFC">
            M
          </text>
        </g>
      )
    case 'buzzer':
      return (
        <g transform={`translate(${x}, ${y})`}>
          <circle cx="14" cy="10" r="9.5" fill="#1E293B" stroke="#64748B" strokeWidth="1.2" />
          <circle cx="14" cy="10" r="3" fill="#0D1116" stroke="#94A3B8" strokeWidth="0.9" />
          <text x="27" y="9" fontSize="8" fontFamily="JetBrains Mono, monospace" fill="#22C55E">
            +
          </text>
        </g>
      )
    case 'led':
      return (
        <g transform={`translate(${x}, ${y})`}>
          <polygon points="8,4 8,16 20,10" fill="#22C55E" />
          <line x1="20" y1="4" x2="20" y2="16" stroke="#22C55E" strokeWidth="2" />
          <line x1="2" y1="10" x2="27" y2="10" stroke="#94A3B8" strokeWidth="1.2" />
          <path d="M 15 2 L 19 -1 M 21 3 L 25 0" stroke="#86EFAC" strokeWidth="1.1" />
        </g>
      )
    default:
      return null
  }
}

interface FullSchematicProps {
  activePartId: string | null
  onSelectPart: (partId: string | null) => void
}

export function WiringSchematic({ activePartId, onSelectPart }: FullSchematicProps) {
  const resolvedId = resolveWiringPartId(activePartId)
  const leftNodes = WIRING_NODES.filter((n) => n.side === 'left')
  const rightNodes = WIRING_NODES.filter((n) => n.side === 'right')
  const activeNode = WIRING_NODES.find((n) => n.partId === resolvedId) ?? null

  // Staggered vertical slots for clean stepped PCB routing
  const nodeYPositions = [78, 178, 278, 378]
  const leftPinTargetYs = [150, 210, 270, 330]
  const rightPinTargetYs = [148, 172, 224, 282, 336]

  // Map active ESP32 pins for highlight pads
  const activeEspPins = new Set(activeNode?.connections.map((c) => c.espPin) ?? [])

  return (
    <div className="overflow-hidden rounded-xl border border-[#26303A] bg-[#0D1116] text-[#F4F5F3]">
      {/* Technical Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-4 sm:px-6">
        <div>
          <h3 className="text-sm font-semibold text-white">
            Skematik Hardware & Routing Pin ESP32-WROOM-32
          </h3>
          <p className="mt-0.5 text-xs text-[#9AA6B2]">
            Klik modul pada skematik atau baris tabel pinout untuk menyorot jalur sinyal, arah data, dan terminalnya.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 font-mono text-[10px] text-[#CBD5E1] sm:gap-4 sm:text-[11px]">
          {(['adc', 'onewire', 'digital_out', 'digital_in'] as const).map((type) => (
            <span key={type} className="inline-flex items-center gap-1.5">
              <span
                className="h-2 w-4 rounded-xs"
                style={{ backgroundColor: SIGNAL_COLORS[type].stroke }}
              />
              {SIGNAL_COLORS[type].label}
            </span>
          ))}
        </div>
      </div>

      {/* Mobile Quick-Select Pills & Horizontal Scroll Hint */}
      <div className="border-b border-white/10 px-4 py-3 md:hidden">
        <div className="flex flex-wrap gap-1.5">
          {WIRING_NODES.map((n) => {
            const active = resolvedId === n.partId
            return (
              <button
                key={n.partId}
                type="button"
                onClick={() => onSelectPart(active ? null : n.partId)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
                  active
                    ? 'bg-[#0C6E83] text-white'
                    : 'bg-white/5 text-[#CBD5E1] ring-1 ring-white/10'
                }`}
              >
                {n.title.replace(' → DC Water Pump', '').replace('Sensor ', '')}
              </button>
            )
          })}
        </div>
        <p className="mt-2 font-mono text-[10px] text-[#9AA6B2]">
          Geser diagram ke kanan/kiri untuk melihat seluruh jalur pin.
        </p>
      </div>

      {/* EDA Blueprint SVG Canvas */}
      <div className="overflow-x-auto px-3 pt-4 pb-2 sm:px-5">
        <svg
          viewBox="0 0 920 490"
          className="h-auto w-full min-w-[720px] select-none"
          role="img"
          aria-label="Skematik PCB interaktif ESP32-WROOM-32 dengan 8 modul sensor dan aktuator"
        >
          <defs>
            <pattern id="edaDotGrid" width="20" height="20" patternUnits="userSpaceOnUse">
              <circle cx="1" cy="1" r="0.9" fill="#23303D" />
            </pattern>
          </defs>

          {/* Dot-grid Drafting Background */}
          <rect x="0" y="0" width="920" height="490" rx="6" fill="#0D1116" />
          <rect x="8" y="8" width="904" height="474" rx="4" fill="url(#edaDotGrid)" stroke="#1E293B" strokeWidth="1" />

          {/* Engineering Title Block Bottom-Right */}
          <g transform="translate(650, 452)">
            <rect x="0" y="0" width="252" height="24" rx="3" fill="#11171F" stroke="#26303A" strokeWidth="1" />
            <text x="10" y="15.5" fontSize="9" fontFamily="JetBrains Mono, monospace" fill="#94A3B8">
              REV 4.1 · FIRMWARE main.cpp · 9 GPIO
            </text>
          </g>

          {/* Top Standard VCC Rail & Bottom Common GND Rail */}
          <line x1="28" y1="30" x2="892" y2="30" stroke="#EF4444" strokeWidth="1.4" strokeDasharray="5 4" opacity="0.55" />
          <rect x="28" y="16" width="176" height="16" rx="2" fill="#0D1116" />
          <text x="32" y="27" fontSize="9.5" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill="#FCA5A5">
            VCC RAIL (3.3V / 5V STANDAR)
          </text>

          <line x1="28" y1="464" x2="635" y2="464" stroke="#64748B" strokeWidth="1.4" strokeDasharray="5 4" opacity="0.6" />
          <rect x="28" y="454" width="118" height="16" rx="2" fill="#0D1116" />
          <text x="32" y="465" fontSize="9.5" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill="#94A3B8">
            COMMON GND RAIL
          </text>

          {/* Center ESP32-WROOM-32 DevKit Footprint */}
          <g onClick={() => onSelectPart(null)} className="cursor-pointer">
            {/* PCB Substrate */}
            <rect
              x="360"
              y="62"
              width="200"
              height="370"
              rx="10"
              fill="#121922"
              stroke={resolvedId === null ? '#0C6E83' : '#334155'}
              strokeWidth="1.8"
            />
            {/* PCB Antenna Nose + Meander Trace */}
            <rect x="405" y="68" width="110" height="24" rx="2" fill="#0B0F14" stroke="#334155" strokeWidth="0.8" />
            <path
              d="M 418 86 L 418 75 L 432 75 L 432 86 L 446 86 L 446 75 L 460 75 L 460 86 L 474 86 L 474 75 L 496 75"
              fill="none"
              stroke="#CA8A04"
              strokeWidth="1.4"
            />
            {/* Brushed Metal RF Shield */}
            <rect x="396" y="92" width="128" height="82" rx="4" fill="#CBD5E1" stroke="#64748B" strokeWidth="1" />
            <rect x="402" y="98" width="116" height="70" rx="2" fill="#E2E8F0" opacity="0.55" />
            <text x="460" y="130" textAnchor="middle" fontSize="11.5" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill="#0F172A">
              ESP32-WROOM-32
            </text>
            <text x="460" y="146" textAnchor="middle" fontSize="9" fontFamily="JetBrains Mono, monospace" fill="#334155">
              Wi-Fi 2.4GHz · 12-bit ADC
            </text>

            {/* Support ICs & Buttons on PCB */}
            <rect x="444" y="218" width="32" height="32" rx="2" fill="#0B0F14" stroke="#475569" strokeWidth="0.9" />
            <text x="460" y="237" textAnchor="middle" fontSize="7.5" fontFamily="JetBrains Mono, monospace" fill="#94A3B8">
              CP2102
            </text>
            <rect x="448" y="274" width="24" height="16" rx="2" fill="#0B0F14" stroke="#475569" strokeWidth="0.9" />
            <rect x="408" y="378" width="18" height="14" rx="2" fill="#94A3B8" />
            <text x="417" y="403" textAnchor="middle" fontSize="7.5" fontFamily="JetBrains Mono, monospace" fill="#64748B">
              EN
            </text>
            <rect x="494" y="378" width="18" height="14" rx="2" fill="#94A3B8" />
            <text x="503" y="403" textAnchor="middle" fontSize="7.5" fontFamily="JetBrains Mono, monospace" fill="#64748B">
              BOOT
            </text>

            {/* Micro-USB Shell */}
            <rect x="438" y="416" width="44" height="22" rx="2" fill="#CBD5E1" stroke="#64748B" strokeWidth="1" />
            <text x="460" y="410" textAnchor="middle" fontSize="8" fontFamily="JetBrains Mono, monospace" fill="#94A3B8">
              USB 5V / UART
            </text>

            {/* Decorative Gold Pin Header Strips */}
            {Array.from({ length: 14 }).map((_, i) => {
              const py = 112 + i * 21
              return (
                <g key={i}>
                  <circle cx="370" cy={py} r="3" fill="#475569" opacity="0.55" />
                  <circle cx="550" cy={py} r="3" fill="#475569" opacity="0.55" />
                </g>
              )
            })}
          </g>

          {/* Left Column Sensor Nodes + Stepped PCB Traces */}
          {leftNodes.map((node, idx) => {
            const y = nodeYPositions[idx]
            const pinY = y + 34
            const espY = leftPinTargetYs[idx]
            const isSelected = resolvedId === node.partId
            const dimmed = resolvedId !== null && !isSelected
            const conn = node.connections[0]
            const color = SIGNAL_COLORS[conn.signalType].stroke
            const bendX = 286 + idx * 14
            const pathD = `M 250 ${pinY} L ${bendX} ${pinY} L ${bendX} ${espY} L 366 ${espY}`
            const padActive = activeEspPins.has(conn.espPin)

            return (
              <g
                key={node.partId}
                opacity={dimmed ? 0.22 : 1}
                onClick={() => onSelectPart(isSelected ? null : node.partId)}
                className="cursor-pointer transition-opacity duration-200 focus:outline-none"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    onSelectPart(isSelected ? null : node.partId)
                  }
                }}
              >
                {/* VCC & GND subtle drop stubs */}
                <line x1="60" y1="30" x2="60" y2={y} stroke="#EF4444" strokeWidth="1" strokeDasharray="3 3" opacity="0.35" />
                <line x1="82" y1={y + 68} x2="82" y2="464" stroke="#64748B" strokeWidth="1" strokeDasharray="3 3" opacity="0.35" />

                {/* Orthogonal Stepped Trace */}
                <path
                  d={pathD}
                  fill="none"
                  stroke={color}
                  strokeWidth={isSelected ? 2.8 : 1.9}
                  strokeLinejoin="round"
                />
                {isSelected && (
                  <circle r="4" fill="#FFFFFF">
                    <animateMotion dur="1.4s" repeatCount="indefinite" path={pathD} />
                  </circle>
                )}

                {/* Gold Solder Pads */}
                <circle cx="250" cy={pinY} r="4" fill="#EAB308" stroke="#0D1116" strokeWidth="1" />
                <circle cx="368" cy={espY} r={padActive ? 5 : 4} fill={padActive ? color : '#EAB308'} stroke="#0D1116" strokeWidth="1" />

                {/* Pin Callout on ESP32 Edge */}
                <text
                  x="377"
                  y={espY + 3.5}
                  fontSize="9.5"
                  fontWeight="600"
                  fontFamily="JetBrains Mono, monospace"
                  fill={isSelected ? color : '#E2E8F0'}
                >
                  {conn.espPin}
                </text>

                {/* Module Pin Tag */}
                <text
                  x="258"
                  y={pinY - 6}
                  fontSize="8.5"
                  fontFamily="JetBrains Mono, monospace"
                  fill={color}
                >
                  {conn.targetPin.split(' ')[0]}
                </text>

                {/* Module Card */}
                <rect
                  x="28"
                  y={y}
                  width="222"
                  height="68"
                  rx="7"
                  fill={isSelected ? '#15202B' : '#121820'}
                  stroke={isSelected ? color : '#2B3744'}
                  strokeWidth={isSelected ? 1.8 : 1}
                />
                <ModuleFootprint partId={node.partId} x={38} y={y + 12} />
                <text x="82" y={y + 27} fontSize="11.5" fontWeight="700" fill="#F8FAFC">
                  {node.title}
                </text>
                <text x="82" y={y + 45} fontSize="9.2" fontFamily="JetBrains Mono, monospace" fill="#94A3B8">
                  {node.protocol.split(' · ')[0]}
                </text>
              </g>
            )
          })}

          {/* Right Column Level & Actuator Nodes + Stepped PCB Traces */}
          {rightNodes.map((node, idx) => {
            const y = nodeYPositions[idx]
            const isSelected = resolvedId === node.partId
            const dimmed = resolvedId !== null && !isSelected
            const primaryColor = SIGNAL_COLORS[node.connections[0].signalType].stroke

            return (
              <g
                key={node.partId}
                opacity={dimmed ? 0.22 : 1}
                onClick={() => onSelectPart(isSelected ? null : node.partId)}
                className="cursor-pointer transition-opacity duration-200 focus:outline-none"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    onSelectPart(isSelected ? null : node.partId)
                  }
                }}
              >
                {/* VCC & GND subtle drop stubs */}
                <line x1="852" y1="30" x2="852" y2={y} stroke="#EF4444" strokeWidth="1" strokeDasharray="3 3" opacity="0.35" />

                {/* Module Card */}
                <rect
                  x="670"
                  y={y}
                  width="222"
                  height="68"
                  rx="7"
                  fill={isSelected ? '#15202B' : '#121820'}
                  stroke={isSelected ? primaryColor : '#2B3744'}
                  strokeWidth={isSelected ? 1.8 : 1}
                />
                <ModuleFootprint partId={node.partId} x={680} y={y + 12} />
                <text x="726" y={y + 27} fontSize="11.5" fontWeight="700" fill="#F8FAFC">
                  {node.title.replace(' → DC Water Pump', '')}
                </text>
                <text x="726" y={y + 45} fontSize="9.2" fontFamily="JetBrains Mono, monospace" fill="#94A3B8">
                  {node.partId === 'relay' ? 'COM/NO → DC Pump' : node.protocol.split(' (')[0]}
                </text>

                {/* Stepped PCB Traces (2 traces for HC-SR04, 1 for others) */}
                {node.connections.map((conn, cIdx) => {
                  const color = SIGNAL_COLORS[conn.signalType].stroke
                  const pinOffset = node.connections.length === 2 ? (cIdx === 0 ? 22 : 46) : 34
                  const pinY = y + pinOffset
                  const espIndex = idx === 0 ? cIdx : idx + 1
                  const espY = rightPinTargetYs[espIndex]
                  const bendX = 632 - idx * 14 - cIdx * 10
                  const pathD = `M 552 ${espY} L ${bendX} ${espY} L ${bendX} ${pinY} L 670 ${pinY}`
                  const padActive = activeEspPins.has(conn.espPin)

                  return (
                    <g key={conn.espPin}>
                      <path
                        d={pathD}
                        fill="none"
                        stroke={color}
                        strokeWidth={isSelected ? 2.8 : 1.9}
                        strokeLinejoin="round"
                      />
                      {isSelected && (
                        <circle r="4" fill="#FFFFFF">
                          <animateMotion dur="1.4s" repeatCount="indefinite" path={pathD} />
                        </circle>
                      )}
                      <circle cx="552" cy={espY} r={padActive ? 5 : 4} fill={padActive ? color : '#EAB308'} stroke="#0D1116" strokeWidth="1" />
                      <circle cx="670" cy={pinY} r="4" fill="#EAB308" stroke="#0D1116" strokeWidth="1" />

                      <text
                        x="543"
                        y={espY + 3.5}
                        textAnchor="end"
                        fontSize="9.5"
                        fontWeight="600"
                        fontFamily="JetBrains Mono, monospace"
                        fill={isSelected ? color : '#E2E8F0'}
                      >
                        {conn.espPin}
                      </text>
                      <text
                        x="662"
                        y={pinY - 6}
                        textAnchor="end"
                        fontSize="8.5"
                        fontFamily="JetBrains Mono, monospace"
                        fill={color}
                      >
                        {conn.targetPin.split(' ')[0]}
                      </text>
                    </g>
                  )
                })}
              </g>
            )
          })}
        </svg>
      </div>

      {/* Focused Detail Bar or Honest Firmware Footnote */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#11171F] px-4 py-3.5 text-xs sm:px-6">
        {activeNode ? (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="font-semibold text-white">{activeNode.title}:</span>
            {activeNode.connections.map((c) => (
              <span key={c.espPin} className="font-mono text-[#38BDF8]">
                {c.espPin} → {c.targetPin} ({c.label})
              </span>
            ))}
            <span className="text-[#9AA6B2]">· {activeNode.powerNote}</span>
          </div>
        ) : (
          <span className="text-[#9AA6B2]">
            Pemetaan pin GPIO bersumber langsung dari <code className="text-[#F4F5F3]">main.cpp</code>. Rail daya VCC/GND digambarkan sebagai referensi standar karena jalur catu daya eksternal tidak didefinisikan dalam firmware.
          </span>
        )}
        {activeNode && (
          <button
            type="button"
            onClick={() => onSelectPart(null)}
            className="font-medium text-[#38BDF8] hover:underline"
          >
            Tampilkan semua jalur
          </button>
        )}
      </div>
    </div>
  )
}

export function MiniComponentSchematic({
  partId,
  onOpenFull,
}: {
  partId: string
  onOpenFull: (resolvedId: string) => void
}) {
  const resolvedId = resolveWiringPartId(partId)
  const node: WiringNodeSpec | undefined = resolvedId
    ? WIRING_NODES.find((n) => n.partId === resolvedId)
    : undefined

  if (partId === 'esp32') {
    return (
      <div className="mt-5 rounded-lg border border-white/15 bg-[#0D1116] p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-medium text-[#38BDF8]">
            PINOUT HUB ESP32 (9 GPIO TERPETAKAN)
          </span>
          <button
            type="button"
            onClick={() => onOpenFull('')}
            className="text-[11px] font-medium text-[#F4F5F3] underline underline-offset-4 hover:text-[#38BDF8]"
          >
            Buka di Skematik Lengkap
          </button>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-x-4 gap-y-1.5 font-mono text-[11px] text-[#CBD5E1] sm:grid-cols-2">
          <div>GPIO 34 · TDS In (ADC)</div>
          <div>GPIO 13/12 · HC-SR04</div>
          <div>GPIO 32 · Suhu In (1-Wire)</div>
          <div>GPIO 25 · Relay Pompa</div>
          <div>GPIO 35 · TDS Out (ADC)</div>
          <div>GPIO 5 · Buzzer Alarm</div>
          <div>GPIO 33 · Suhu Out (1-Wire)</div>
          <div>GPIO 2 · LED Indikator</div>
        </div>
      </div>
    )
  }

  if (!node) return null

  return (
    <div className="mt-5 rounded-lg border border-white/15 bg-[#0D1116] p-3.5 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[11px] font-medium text-[#38BDF8]">
          RANGKAIAN PIN KOMPONEN
        </span>
        <button
          type="button"
          onClick={() => onOpenFull(node.partId)}
          className="text-[11px] font-medium text-[#F4F5F3] underline underline-offset-4 hover:text-[#38BDF8]"
        >
          Buka di Skematik Lengkap
        </button>
      </div>

      <svg
        viewBox="0 0 420 144"
        className="mt-3 h-auto w-full select-none"
        role="img"
        aria-label={`Skematik pin ${node.title}`}
      >
        <defs>
          <pattern id="miniDotGrid" width="16" height="16" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="0.8" fill="#1F2A36" />
          </pattern>
        </defs>
        <rect x="0" y="0" width="420" height="144" rx="6" fill="url(#miniDotGrid)" stroke="#1E293B" />

        {/* ESP32 Mini Edge */}
        <rect x="10" y="14" width="118" height="114" rx="6" fill="#121922" stroke="#334155" strokeWidth="1.2" />
        <rect x="26" y="24" width="86" height="26" rx="2" fill="#CBD5E1" />
        <text x="69" y="40" textAnchor="middle" fontSize="8.5" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill="#0F172A">
          ESP32-WROOM
        </text>

        {/* Target Module Mini Card + Footprint */}
        <rect x="262" y="14" width="148" height="114" rx="6" fill="#121820" stroke="#0C6E83" strokeWidth="1.2" />
        <ModuleFootprint partId={node.partId} x={316} y={24} />
        <text x="336" y="56" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#F8FAFC">
          {node.title.replace(' → DC Water Pump', '')}
        </text>
        <text x="336" y="70" textAnchor="middle" fontSize="8" fontFamily="JetBrains Mono, monospace" fill="#38BDF8">
          {partId === 'pump' ? 'COM/NO → DC Pump' : node.protocol.split(' · ')[0]}
        </text>

        {/* Orthogonal PCB Trace(s) */}
        {node.connections.map((conn, idx) => {
          const y = node.connections.length === 2 ? (idx === 0 ? 74 : 96) : 82
          const color = SIGNAL_COLORS[conn.signalType].stroke
          const pathD = `M 128 ${y} L 262 ${y}`
          return (
            <g key={conn.espPin}>
              <path d={pathD} stroke={color} strokeWidth="2.2" fill="none" />
              <circle r="3" fill="#FFFFFF">
                <animateMotion dur="1.3s" repeatCount="indefinite" path={pathD} />
              </circle>
              <circle cx="128" cy={y} r="3.5" fill="#EAB308" />
              <circle cx="262" cy={y} r="3.5" fill="#EAB308" />
              <text x="120" y={y + 3} textAnchor="end" fontSize="8.5" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill="#E2E8F0">
                {conn.espPin}
              </text>
              <text x="270" y={y + 3} fontSize="8.5" fontFamily="JetBrains Mono, monospace" fill="#E2E8F0">
                {conn.targetPin.split(' ')[0]}
              </text>
              <text x="195" y={y - 6} textAnchor="middle" fontSize="7.8" fontFamily="JetBrains Mono, monospace" fill={color}>
                {SIGNAL_COLORS[conn.signalType].label.split(' ')[0]}
              </text>
            </g>
          )
        })}

        {/* Standard VCC / GND Bus */}
        <line x1="128" y1="114" x2="262" y2="114" stroke="#64748B" strokeWidth="1" strokeDasharray="3 3" />
        <text x="195" y="128" textAnchor="middle" fontSize="7.6" fontFamily="JetBrains Mono, monospace" fill="#94A3B8">
          {node.powerNote}
        </text>
      </svg>
    </div>
  )
}
