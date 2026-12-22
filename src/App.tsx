import { useEffect, useMemo, useRef, useState } from 'react'
import {
  BellOff,
  Droplets,
  Layers,
  Play,
  RotateCcw,
  Square,
  Tag,
  RefreshCw,
} from 'lucide-react'
import { SmartWaterFilter3D } from './components/SmartWaterFilter3D'
import { ShowcaseSections } from './components/ShowcaseSections'
import { COMPONENT_SPECS, ICSE_RESULTS, type PartCategory } from './data/projectData'

const STAGE2_SAMPLES = ICSE_RESULTS.filter((r) => r.passed)
const MAX_USE_COUNT = 50

const CATEGORY_LABELS: Record<PartCategory, string> = {
  electronics: 'Elektronik',
  sensor: 'Sensor',
  filter: '6 Lapis Filter',
  vessel: 'Wadah',
}

export default function App() {
  const viewerRef = useRef<HTMLDivElement | null>(null)
  const [selectedPartId, setSelectedPartId] = useState<string | null>('esp32')
  const [activeCategory, setActiveCategory] = useState<PartCategory>('electronics')
  const [exploded, setExploded] = useState(false)
  const [showLabels, setShowLabels] = useState(true)
  const [cameraResetKey, setCameraResetKey] = useState(0)

  // Live IoT simulation mirroring main.cpp logic
  const [sampleId, setSampleId] = useState(STAGE2_SAMPLES[0].id)
  const [isPumpOn, setIsPumpOn] = useState(false)
  const [isAlarmActive, setIsAlarmActive] = useState(false)
  const [distanceCm, setDistanceCm] = useState(11) // 11cm = RENDAH, <=5cm = PENUH
  const [useCount, setUseCount] = useState(17) // Recorded cycles in ICSE paper
  const [progress, setProgress] = useState(0) // 0..1 filtration progress

  const activeSample = useMemo(
    () => STAGE2_SAMPLES.find((s) => s.id === sampleId) ?? STAGE2_SAMPLES[0],
    [sampleId],
  )

  useEffect(() => {
    if (!isPumpOn) return
    const timer = window.setInterval(() => {
      setProgress((p) => Math.min(1, p + 0.08))
      setDistanceCm((d) => {
        const next = Math.max(5, Number((d - 0.6).toFixed(1)))
        if (next <= 5) {
          setIsPumpOn(false)
          setIsAlarmActive(true)
          setUseCount((c) => Math.min(MAX_USE_COUNT, c + 1))
        }
        return next
      })
    }, 500)
    return () => window.clearInterval(timer)
  }, [isPumpOn])

  const currentTdsOut = Math.round(
    activeSample.tdsIn - (activeSample.tdsIn - activeSample.tdsOut) * Math.max(progress, isPumpOn ? 0.25 : progress),
  )
  const currentEcOut = Math.round(currentTdsOut / 0.64)
  const currentEfficiency =
    progress > 0
      ? Math.max(0, Math.round(((activeSample.tdsIn - currentTdsOut) / activeSample.tdsIn) * 1000) / 10)
      : 0

  const waterLevelLabel =
    distanceCm <= 5 ? 'PENUH' : distanceCm >= 10 ? 'RENDAH' : 'SEDANG'

  const handleTogglePump = () => {
    if (isPumpOn) {
      setIsPumpOn(false)
      setUseCount((c) => Math.min(MAX_USE_COUNT, c + 1))
      return
    }
    if (useCount >= MAX_USE_COUNT) {
      setIsAlarmActive(true)
      return
    }
    if (distanceCm <= 5) {
      setDistanceCm(11)
      setProgress(0)
    }
    setIsAlarmActive(false)
    setIsPumpOn(true)
  }

  const handleSelectSample = (id: string) => {
    setSampleId(id)
    setIsPumpOn(false)
    setIsAlarmActive(false)
    setDistanceCm(11)
    setProgress(0)
  }

  const handleFocus3DPart = (partId: string, shouldExplode?: boolean) => {
    setSelectedPartId(partId)
    const spec = COMPONENT_SPECS[partId]
    if (spec) setActiveCategory(spec.category)
    if (typeof shouldExplode === 'boolean') setExploded(shouldExplode)
    viewerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  const filteredParts = useMemo(
    () => Object.values(COMPONENT_SPECS).filter((p) => p.category === activeCategory),
    [activeCategory],
  )

  const selectedSpec = selectedPartId ? COMPONENT_SPECS[selectedPartId] : null

  return (
    <div className="min-h-screen bg-[#F7FAFC] text-[#0C1B2A]">
      {/* Minimal Header */}
      <header className="sticky top-0 z-30 border-b border-[#DCE5EE] bg-[#F7FAFC]/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <a href="#top" className="flex items-center gap-2 font-bold tracking-tight text-[#0C1B2A]">
            <Droplets className="h-5 w-5 text-[#0B6E8C]" />
            <span>Smart Water Filter</span>
            <span className="hidden rounded bg-[#E2E8F0] px-1.5 py-0.5 font-mono text-[11px] font-medium text-[#4A6075] sm:inline">
              ESP32 · ICSE 2025
            </span>
          </a>
          <nav className="flex items-center gap-5 text-sm font-medium text-[#4A6075]">
            <a href="#filtrasi" className="hover:text-[#0B6E8C]">Filtrasi</a>
            <a href="#arsitektur" className="hover:text-[#0B6E8C]">IoT & Pinout</a>
            <a href="#riset" className="hover:text-[#0B6E8C]">Data Uji</a>
            <a href="#dokumentasi" className="hidden hover:text-[#0B6E8C] sm:inline">Prototipe</a>
          </nav>
        </div>
      </header>

      {/* Hero + Interactive 3D Digital Twin */}
      <main id="top" className="mx-auto max-w-6xl px-4 pt-8 pb-6 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <h1 className="text-3xl font-extrabold tracking-tight text-[#0C1B2A] sm:text-4xl">
              Prototipe penyaring air otomatis berbasis ESP32
            </h1>
            <p className="mt-2.5 text-base leading-relaxed text-[#4A6075]">
              Putar model 3D di bawah, klik tiap sensor atau lapisan filter untuk inspeksi teknis, atau jalankan simulasi pompa berdasarkan logika firmware <code className="font-mono text-sm">main.cpp</code>.
            </p>
          </div>

          {/* Sample Selector for Simulation */}
          <div className="flex flex-wrap items-center gap-1.5">
            {STAGE2_SAMPLES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => handleSelectSample(s.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  sampleId === s.id
                    ? 'bg-[#0C1B2A] text-white'
                    : 'border border-[#DCE5EE] bg-white text-[#4A6075] hover:border-[#0B6E8C]'
                }`}
              >
                Sampel {idx + 1}: {s.label.split(': ')[1]}
              </button>
            ))}
          </div>
        </div>

        {/* 3D Stage + Inspector Grid */}
        <div ref={viewerRef} className="mt-6 grid gap-5 lg:grid-cols-12">
          {/* Left: 3D Viewport + Control Bar */}
          <div className="flex flex-col gap-3 lg:col-span-8">
            <div className="relative h-[440px] w-full sm:h-[520px]">
              <SmartWaterFilter3D
                selectedPartId={selectedPartId}
                onSelectPart={(id) => {
                  setSelectedPartId(id)
                  if (id && COMPONENT_SPECS[id]) {
                    setActiveCategory(COMPONENT_SPECS[id].category)
                  }
                }}
                exploded={exploded}
                isPumpOn={isPumpOn}
                isAlarmActive={isAlarmActive}
                showLabels={showLabels}
                cameraResetKey={cameraResetKey}
              />

              {/* Floating Top-Left Status Pill */}
              <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs font-semibold ${
                    isPumpOn
                      ? 'bg-[#15803D] text-white'
                      : 'bg-[#0C1B2A]/85 text-[#CBD5E1]'
                  }`}
                >
                  <span className={`h-2 w-2 rounded-full ${isPumpOn ? 'bg-white animate-pulse' : 'bg-[#64748B]'}`} />
                  POMPA {isPumpOn ? 'ON' : 'OFF'}
                </span>
                {isAlarmActive && (
                  <span className="rounded-full bg-[#DC2626] px-3 py-1 font-mono text-xs font-semibold text-white">
                    ALARM: {useCount >= MAX_USE_COUNT ? 'GANTI FILTER' : 'TANGKI PENUH'}
                  </span>
                )}
              </div>

              {/* Floating Bottom Controls */}
              <div className="absolute right-3 bottom-3 left-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleTogglePump}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold text-white shadow-sm transition-colors ${
                      isPumpOn
                        ? 'bg-[#DC2626] hover:bg-[#B91C1C]'
                        : 'bg-[#0B6E8C] hover:bg-[#095973]'
                    }`}
                  >
                    {isPumpOn ? <Square className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    {isPumpOn ? 'Stop Pump' : 'Start Pump'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setExploded((v) => !v)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                      exploded
                        ? 'bg-[#D97706] text-white'
                        : 'bg-white/90 text-[#0C1B2A] hover:bg-white'
                    }`}
                  >
                    <Layers className="h-3.5 w-3.5" />
                    {exploded ? 'Tutup Exploded' : 'Exploded View'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowLabels((v) => !v)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                      showLabels
                        ? 'bg-white/95 text-[#0C1B2A]'
                        : 'bg-[#0C1B2A]/80 text-[#CBD5E1] ring-1 ring-white/20'
                    }`}
                  >
                    <Tag className="h-3.5 w-3.5" />
                    Label
                  </button>

                  {isAlarmActive && (
                    <button
                      type="button"
                      onClick={() => setIsAlarmActive(false)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#FEF3C7] px-3 py-2 text-xs font-semibold text-[#92400E]"
                    >
                      <BellOff className="h-3.5 w-3.5" />
                      Matikan Alarm
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedPartId(null)
                    setCameraResetKey((k) => k + 1)
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0C1B2A]/85 px-3 py-2 text-xs font-semibold text-[#F7FAFC] ring-1 ring-white/20 hover:bg-[#1E293B]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Kamera
                </button>
              </div>
            </div>

            {/* Live Simulated MQTT Telemetry Strip */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
              <div className="rounded-xl border border-[#DCE5EE] bg-white px-3.5 py-2.5">
                <p className="text-[11px] font-medium text-[#4A6075]">TDS / EC Input</p>
                <p className="mt-0.5 font-mono text-sm font-bold text-[#D97706]">
                  {activeSample.tdsIn} ppm
                </p>
                <p className="font-mono text-[11px] text-[#4A6075]">{activeSample.ecIn} µS/cm</p>
              </div>
              <div className="rounded-xl border border-[#DCE5EE] bg-white px-3.5 py-2.5">
                <p className="text-[11px] font-medium text-[#4A6075]">TDS / EC Output</p>
                <p className="mt-0.5 font-mono text-sm font-bold text-[#0B6E8C]">
                  {progress > 0 ? `${currentTdsOut} ppm` : '0 ppm'}
                </p>
                <p className="font-mono text-[11px] text-[#4A6075]">
                  {progress > 0 ? `${currentEcOut} µS/cm` : 'Menunggu pompa'}
                </p>
              </div>
              <div className="rounded-xl border border-[#DCE5EE] bg-white px-3.5 py-2.5">
                <p className="text-[11px] font-medium text-[#4A6075]">Suhu In / Out</p>
                <p className="mt-0.5 font-mono text-sm font-bold text-[#0C1B2A]">
                  {activeSample.tempIn}° / {activeSample.tempOut}°C
                </p>
                <p className="font-mono text-[11px] text-[#4A6075]">DS18B20 10-bit</p>
              </div>
              <div className="rounded-xl border border-[#DCE5EE] bg-white px-3.5 py-2.5">
                <p className="text-[11px] font-medium text-[#4A6075]">Level Ultrasonik</p>
                <p className="mt-0.5 font-mono text-sm font-bold text-[#0C1B2A]">
                  {distanceCm.toFixed(1)} cm
                </p>
                <p className="font-mono text-[11px] text-[#4A6075]">{waterLevelLabel} · Ef {currentEfficiency}%</p>
              </div>
              <div className="col-span-2 flex items-center justify-between rounded-xl border border-[#DCE5EE] bg-white px-3.5 py-2.5 sm:col-span-1 sm:flex-col sm:items-start">
                <div>
                  <p className="text-[11px] font-medium text-[#4A6075]">Siklus Filter</p>
                  <p className="mt-0.5 font-mono text-sm font-bold text-[#15803D]">
                    {useCount}/{MAX_USE_COUNT}x
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setUseCount(0)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0B6E8C] hover:underline"
                >
                  <RefreshCw className="h-3 w-3" /> Reset
                </button>
              </div>
            </div>
          </div>

          {/* Right: Component Inspector Panel */}
          <aside className="flex flex-col rounded-2xl border border-[#DCE5EE] bg-white p-5 lg:col-span-4">
            <div className="flex flex-wrap gap-1.5 border-b border-[#EDF2F7] pb-3">
              {(Object.keys(CATEGORY_LABELS) as PartCategory[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setActiveCategory(cat)
                    const first = Object.values(COMPONENT_SPECS).find((p) => p.category === cat)
                    if (first) setSelectedPartId(first.id)
                    if (cat === 'filter') setExploded(true)
                  }}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                    activeCategory === cat
                      ? 'bg-[#0B6E8C] text-white'
                      : 'bg-[#F1F5F9] text-[#4A6075] hover:bg-[#E2E8F0]'
                  }`}
                >
                  {CATEGORY_LABELS[cat]}
                </button>
              ))}
            </div>

            {/* Quick-pick component buttons */}
            <div className="mt-3 flex flex-wrap gap-1.5">
              {filteredParts.map((part) => (
                <button
                  key={part.id}
                  type="button"
                  onClick={() => setSelectedPartId(part.id)}
                  className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                    selectedPartId === part.id
                      ? 'border-[#0B6E8C] bg-[#E0F2FE] text-[#0C1B2A]'
                      : 'border-[#DCE5EE] bg-white text-[#4A6075] hover:border-[#0B6E8C]/50'
                  }`}
                >
                  {part.shortLabel}
                </button>
              ))}
            </div>

            {/* Selected Component Details */}
            {selectedSpec ? (
              <div className="mt-5 flex-1 border-t border-[#EDF2F7] pt-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#0B6E8C]">
                    {CATEGORY_LABELS[selectedSpec.category]}
                  </span>
                  {selectedSpec.gpio && (
                    <span className="rounded bg-[#F1F5F9] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#0C1B2A]">
                      {selectedSpec.gpio}
                    </span>
                  )}
                </div>
                <h2 className="mt-1.5 text-lg font-bold text-[#0C1B2A]">
                  {selectedSpec.name}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#4A6075]">
                  {selectedSpec.summary}
                </p>
                <ul className="mt-4 space-y-2 text-xs leading-relaxed text-[#4A6075]">
                  {selectedSpec.details.map((line, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0B6E8C]" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="mt-5 flex-1 border-t border-[#EDF2F7] pt-4 text-sm text-[#4A6075]">
                Klik salah satu komponen pada model 3D atau pilih dari daftar di atas untuk melihat pin GPIO dan spesifikasi kerjanya.
              </div>
            )}

            <p className="mt-4 border-t border-[#EDF2F7] pt-3 text-[11px] text-[#4A6075]">
              Drag untuk rotasi, scroll untuk zoom, klik komponen untuk fokus kamera.
            </p>
          </aside>
        </div>
      </main>

      <ShowcaseSections onFocus3DPart={handleFocus3DPart} />
    </div>
  )
}
