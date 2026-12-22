import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Lenis from 'lenis'
import {
  ArrowDown,
  BellOff,
  CircuitBoard,
  Layers,
  Menu,
  Play,
  RefreshCw,
  RotateCcw,
  Square,
  Tag,
  X,
} from 'lucide-react'
import { SmartWaterFilter3D } from './components/SmartWaterFilter3D'
import { ShowcaseSections } from './components/ShowcaseSections'
import { Reveal } from './components/Reveal'
import { MiniComponentSchematic, resolveWiringPartId } from './components/WiringSchematic'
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
  const lenisRef = useRef<Lenis | null>(null)
  const [selectedPartId, setSelectedPartId] = useState<string | null>(null)
  const [activeCategory, setActiveCategory] = useState<PartCategory>('electronics')
  const [exploded, setExploded] = useState(false)
  const [showLabels, setShowLabels] = useState(true)
  const [cameraResetKey, setCameraResetKey] = useState(0)
  const [showMiniSchematic, setShowMiniSchematic] = useState(false)
  const [activeWiringPartId, setActiveWiringPartId] = useState<string | null>('hcsr04')
  const [isScrolled, setIsScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  // Live IoT simulation mirroring main.cpp logic
  const [sampleId, setSampleId] = useState(STAGE2_SAMPLES[0].id)
  const [isPumpOn, setIsPumpOn] = useState(false)
  const [isAlarmActive, setIsAlarmActive] = useState(false)
  const [distanceCm, setDistanceCm] = useState(11)
  const [useCount, setUseCount] = useState(17)
  const [progress, setProgress] = useState(0)

  // Lenis smooth scroll + docked/floating navbar state
  useEffect(() => {
    const onNativeScroll = () => setIsScrolled(window.scrollY > 24)
    onNativeScroll()
    window.addEventListener('scroll', onNativeScroll, { passive: true })

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) {
      return () => window.removeEventListener('scroll', onNativeScroll)
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    })
    lenisRef.current = lenis
    lenis.on('scroll', ({ scroll }: { scroll: number }) => {
      setIsScrolled(scroll > 24)
    })

    let rafId = 0
    const raf = (time: number) => {
      lenis.raf(time)
      rafId = window.requestAnimationFrame(raf)
    }
    rafId = window.requestAnimationFrame(raf)

    return () => {
      window.removeEventListener('scroll', onNativeScroll)
      window.cancelAnimationFrame(rafId)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [])

  const scrollToTarget = useCallback((selector: string) => {
    setMobileMenuOpen(false)
    if (selector === '#hero') {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0)
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
      return
    }
    const el = document.querySelector(selector) as HTMLElement | null
    if (!el) return
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: -84 })
    } else {
      el.scrollIntoView({ behavior: 'smooth' })
    }
  }, [])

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
    activeSample.tdsIn -
      (activeSample.tdsIn - activeSample.tdsOut) *
        Math.max(progress, isPumpOn ? 0.25 : progress),
  )
  const currentEcOut = Math.round(currentTdsOut / 0.64)
  const currentEfficiency =
    progress > 0
      ? Math.max(
          0,
          Math.round(((activeSample.tdsIn - currentTdsOut) / activeSample.tdsIn) * 1000) / 10,
        )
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

  const handleFocus3DPart = useCallback(
    (partId: string, shouldExplode?: boolean) => {
      setSelectedPartId(partId)
      const spec = COMPONENT_SPECS[partId]
      if (spec) setActiveCategory(spec.category)
      if (typeof shouldExplode === 'boolean') setExploded(shouldExplode)
      scrollToTarget('#studio-3d')
    },
    [scrollToTarget],
  )

  const filteredParts = useMemo(
    () => Object.values(COMPONENT_SPECS).filter((p) => p.category === activeCategory),
    [activeCategory],
  )

  const selectedSpec = selectedPartId ? COMPONENT_SPECS[selectedPartId] : null
  const hasSchematic =
    selectedSpec &&
    (selectedSpec.id === 'esp32' || resolveWiringPartId(selectedSpec.id) !== null)

  const handleOpenFullSchematic = useCallback(
    (resolvedId: string) => {
      setActiveWiringPartId(resolvedId || null)
      scrollToTarget('#arsitektur')
    },
    [scrollToTarget],
  )

  return (
    <div className="min-h-screen bg-[#F4F5F3] text-[#101418]">
      {/* Fixed at top, floating pill on scroll */}
      <header
        className={`pointer-events-none fixed inset-x-0 top-0 z-40 transition-[padding] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isScrolled ? 'px-3 pt-2.5 sm:px-6 sm:pt-3' : 'px-0 pt-0'
        }`}
      >
        <div
          className={`pointer-events-auto mx-auto backdrop-blur-md transition-[max-width,border-radius,background-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isScrolled
              ? 'max-w-4xl rounded-full bg-[#F4F5F3]/92 shadow-[0_12px_32px_-8px_rgba(16,20,24,0.16)]'
              : 'max-w-full rounded-none border-b border-[#D8DDD8]/90 bg-[#F4F5F3]/95'
          }`}
        >
          <div
            className={`mx-auto flex items-center justify-between transition-[padding,max-width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isScrolled ? 'max-w-4xl px-4 py-2.5 sm:px-6' : 'max-w-6xl px-4 py-3.5 sm:px-6 sm:py-4 lg:px-8'
            }`}
          >
            <button
              type="button"
              onClick={() => scrollToTarget('#hero')}
              className="flex items-center gap-2 text-sm font-semibold tracking-tight text-[#101418] sm:gap-2.5"
            >
              <img src="/logo/logo.svg" alt="" className="h-6 w-6 sm:h-7 sm:w-7" aria-hidden="true" />
              <span>Smart Water Filter</span>
            </button>

            {/* Desktop Nav */}
            <nav className="hidden items-center gap-6 text-sm text-[#53606E] md:flex lg:gap-7">
              <button type="button" onClick={() => scrollToTarget('#studio-3d')} className="hover:text-[#101418]">
                Model 3D
              </button>
              <button type="button" onClick={() => scrollToTarget('#filtrasi')} className="hover:text-[#101418]">
                Filtrasi
              </button>
              <button type="button" onClick={() => scrollToTarget('#arsitektur')} className="hover:text-[#101418]">
                Arsitektur
              </button>
              <button type="button" onClick={() => scrollToTarget('#riset')} className="hover:text-[#101418]">
                Riset ICSE
              </button>
              <button type="button" onClick={() => scrollToTarget('#dokumentasi')} className="hover:text-[#101418]">
                Prototipe
              </button>
            </nav>

            {/* Mobile Nav Toggle */}
            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((o) => !o)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#101418] hover:bg-black/5 md:hidden"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Navigasi seluler"
            className="pointer-events-auto mx-auto mt-2 max-w-4xl rounded-2xl border border-[#D8DDD8] bg-[#F4F5F3]/98 p-2 shadow-[0_16px_32px_-12px_rgba(16,20,24,0.2)] backdrop-blur-md md:hidden"
          >
            {[
              { id: '#studio-3d', label: 'Model 3D & Simulasi' },
              { id: '#filtrasi', label: '6 Lapis Filtrasi' },
              { id: '#arsitektur', label: 'Arsitektur IoT & Pinout' },
              { id: '#riset', label: 'Validasi ICSE 2025' },
              { id: '#dokumentasi', label: 'Prototipe & Tim' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToTarget(item.id)}
                className="flex w-full items-center justify-between rounded-xl px-4 py-2.5 text-left text-sm font-medium text-[#101418] hover:bg-black/5"
              >
                {item.label}
              </button>
            ))}
          </nav>
        )}
      </header>
      <div className="h-[57px] sm:h-[61px]" aria-hidden="true" />

      {/* 1. Full-Viewport Editorial Hero */}
      <section id="hero" className="mx-auto flex min-h-[calc(100vh-57px)] max-w-6xl flex-col justify-between px-4 pt-8 pb-10 sm:min-h-[calc(100vh-61px)] sm:px-6 sm:pt-14 sm:pb-12 lg:px-8 lg:pt-20">
        <div className="grid items-center gap-8 sm:gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <Reveal>
              <h1 className="font-display text-[clamp(2rem,7.2vw,4.3rem)] leading-[1.08] font-bold text-[#101418]">
                Menjernihkan air, membaca setiap molekulnya secara langsung.
              </h1>
            </Reveal>
            <Reveal delayMs={90}>
              <p className="mt-5 max-w-[54ch] text-sm leading-relaxed text-[#53606E] sm:mt-7 sm:text-lg">
                Prototipe filtrasi gravitasi enam lapis berbasis ESP32 yang memantau TDS, konduktivitas listrik, suhu, dan ketinggian air secara real-time melalui MQTT dan Blynk.
              </p>
            </Reveal>
            <Reveal delayMs={160}>
              <div className="mt-7 flex flex-wrap items-center gap-3 sm:mt-9 sm:gap-4">
                <button
                  type="button"
                  onClick={() => scrollToTarget('#studio-3d')}
                  className="inline-flex items-center gap-2 rounded-full bg-[#101418] px-5 py-2.5 text-sm font-medium text-[#F4F5F3] hover:bg-[#0C6E83] sm:px-6 sm:py-3"
                >
                  Eksplorasi Model 3D
                  <ArrowDown className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToTarget('#riset')}
                  className="rounded-full border border-[#C6CDC6] px-5 py-2.5 text-sm font-medium text-[#101418] hover:border-[#101418] sm:px-6 sm:py-3"
                >
                  Data Uji ICSE 2025
                </button>
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-5">
            <Reveal variant="clip" delayMs={120}>
              <figure>
                <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#101418] sm:aspect-[4/5]">
                  <img
                    src="/photos/expo-angle.jpg"
                    alt="Prototipe fisik Smart Water Filter ESP32 pada Expo UINIC 7.0"
                    className="h-full w-full object-cover"
                  />
                </div>
                <figcaption className="mt-2.5 flex items-center justify-between text-xs text-[#53606E]">
                  <span>Prototipe fisik · Expo UINIC 7.0</span>
                  <span className="font-mono">UIN Sunan Kalijaga</span>
                </figcaption>
              </figure>
            </Reveal>
          </div>
        </div>

        {/* Hairline Architectural Spec Strip */}
        <Reveal delayMs={220}>
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-5 border-t border-[#D8DDD8] pt-5 sm:mt-16 sm:grid-cols-4 sm:gap-x-8 sm:pt-6">
            <div>
              <p className="text-xs text-[#53606E]">Pengendali Utama</p>
              <p className="mt-1 font-mono text-sm font-medium text-[#101418]">ESP32-WROOM-32</p>
            </div>
            <div>
              <p className="text-xs text-[#53606E]">Media Penyaringan</p>
              <p className="mt-1 font-mono text-sm font-medium text-[#101418]">6 Lapis Gravitasi</p>
            </div>
            <div>
              <p className="text-xs text-[#53606E]">Reduksi TDS Terbaik</p>
              <p className="mt-1 font-mono text-sm font-medium text-[#0C6E83]">547 ke 210 ppm</p>
            </div>
            <div>
              <p className="text-xs text-[#53606E]">Dokumentasi Ilmiah</p>
              <p className="mt-1 font-mono text-sm font-medium text-[#101418]">7th ICSE 2025 · ID 81</p>
            </div>
          </div>
        </Reveal>
      </section>

      {/* 2. Full-Bleed Dark 3D Digital Twin Studio */}
      <section id="studio-3d" className="bg-[#101418] py-16 text-[#F4F5F3] sm:py-24 lg:py-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col justify-between gap-5 border-b border-white/10 pb-6 sm:gap-6 sm:pb-8 lg:flex-row lg:items-end">
              <div className="max-w-xl">
                <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-4xl">
                  Digital twin interaktif
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[#9AA6B2] sm:mt-3 sm:text-base">
                  Putar diorama, bedah enam lapisan filter dalam mode exploded, atau aktifkan simulasi pompa yang mengikuti logika <code className="text-[#E2E8F0]">main.cpp</code>.
                </p>
              </div>

              {/* Quiet Sample Switcher */}
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                {STAGE2_SAMPLES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => handleSelectSample(s.id)}
                    className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors sm:px-3.5 ${
                      sampleId === s.id
                        ? 'bg-[#F4F5F3] text-[#101418]'
                        : 'border border-white/15 text-[#9AA6B2] hover:border-white/40 hover:text-white'
                    }`}
                  >
                    {s.label.split(': ')[1]}
                  </button>
                ))}
              </div>
            </div>
          </Reveal>

          {/* Wide Unobstructed 3D Stage (Dock below canvas on mobile, floating overlay on sm+) */}
          <div className="relative mt-6 sm:mt-8">
            <div className="relative h-[360px] w-full overflow-hidden rounded-xl border border-white/10 sm:h-[520px] lg:h-[580px]">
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

              {/* Top-left subtle state readout */}
              <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap items-center gap-2 sm:top-4 sm:left-4">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] font-medium sm:px-3 sm:text-[11px] ${
                    isPumpOn
                      ? 'bg-[#15803D] text-white'
                      : 'bg-[#101418]/80 text-[#9AA6B2] ring-1 ring-white/15'
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${isPumpOn ? 'bg-white animate-pulse' : 'bg-[#64748B]'}`} />
                  POMPA {isPumpOn ? 'ON' : 'OFF'}
                </span>
                {isAlarmActive && (
                  <span className="rounded-full bg-[#DC2626] px-2.5 py-1 font-mono text-[10px] font-medium text-white sm:px-3 sm:text-[11px]">
                    ALARM: {useCount >= MAX_USE_COUNT ? 'GANTI FILTER' : 'TANGKI PENUH'}
                  </span>
                )}
              </div>
            </div>

            {/* Minimal control dock (below canvas on mobile, floating inside on sm+) */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 sm:absolute sm:right-4 sm:bottom-4 sm:left-4 sm:mt-0">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={handleTogglePump}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-white sm:px-4 sm:py-2 ${
                    isPumpOn ? 'bg-[#DC2626] hover:bg-[#B91C1C]' : 'bg-[#0C6E83] hover:bg-[#0A5A6C]'
                  }`}
                >
                  {isPumpOn ? <Square className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {isPumpOn ? 'Stop Pump' : 'Start Pump'}
                </button>

                <button
                  type="button"
                  onClick={() => setExploded((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium sm:px-4 sm:py-2 ${
                    exploded
                      ? 'bg-[#B86B21] text-white'
                      : 'bg-white/10 text-[#F4F5F3] ring-1 ring-white/20 hover:bg-white/15 sm:bg-[#101418]/85'
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" />
                  {exploded ? 'Tutup Exploded' : 'Exploded'}
                </button>

                <button
                  type="button"
                  onClick={() => setShowLabels((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium sm:px-3.5 sm:py-2 ${
                    showLabels
                      ? 'bg-white/15 text-white ring-1 ring-white/25'
                      : 'bg-white/5 text-[#9AA6B2] ring-1 ring-white/15 sm:bg-[#101418]/80'
                  }`}
                >
                  <Tag className="h-3.5 w-3.5" />
                  Label
                </button>

                {isAlarmActive && (
                  <button
                    type="button"
                    onClick={() => setIsAlarmActive(false)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF3C7] px-3 py-1.5 text-xs font-medium text-[#78350F] sm:px-3.5 sm:py-2"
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
                className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1.5 text-xs font-medium text-[#CBD5E1] ring-1 ring-white/15 hover:text-white sm:bg-[#101418]/85 sm:px-3.5 sm:py-2"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>
          </div>

          {/* Hairline Telemetry Strip (Zero Cards) */}
          <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-5 border-y border-white/10 py-5 sm:mt-8 sm:grid-cols-5 sm:gap-x-6 sm:py-6">
            <div>
              <p className="text-xs text-[#9AA6B2]">Input TDS / EC</p>
              <p className="mt-1 font-mono text-lg font-medium text-[#F59E0B] tabular-nums">
                {activeSample.tdsIn} ppm
              </p>
              <p className="font-mono text-xs text-[#6E7C8A] tabular-nums">{activeSample.ecIn} µS/cm</p>
            </div>
            <div>
              <p className="text-xs text-[#9AA6B2]">Output TDS / EC</p>
              <p className="mt-1 font-mono text-lg font-medium text-[#38BDF8] tabular-nums">
                {progress > 0 ? `${currentTdsOut} ppm` : '0 ppm'}
              </p>
              <p className="font-mono text-xs text-[#6E7C8A] tabular-nums">
                {progress > 0 ? `${currentEcOut} µS/cm` : 'Menunggu pompa'}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#9AA6B2]">Suhu In / Out</p>
              <p className="mt-1 font-mono text-lg font-medium text-white tabular-nums">
                {activeSample.tempIn}° / {activeSample.tempOut}°C
              </p>
              <p className="font-mono text-xs text-[#6E7C8A]">DS18B20 10-bit</p>
            </div>
            <div>
              <p className="text-xs text-[#9AA6B2]">Level Ultrasonik</p>
              <p className="mt-1 font-mono text-lg font-medium text-white tabular-nums">
                {distanceCm.toFixed(1)} cm
              </p>
              <p className="font-mono text-xs text-[#6E7C8A] tabular-nums">
                {waterLevelLabel} · Ef {currentEfficiency}%
              </p>
            </div>
            <div className="col-span-2 flex items-center justify-between sm:col-span-1 sm:flex-col sm:items-start">
              <div>
                <p className="text-xs text-[#9AA6B2]">Siklus Filter</p>
                <p className="mt-1 font-mono text-lg font-medium text-[#4ADE80] tabular-nums">
                  {useCount}/{MAX_USE_COUNT}x
                </p>
              </div>
              <button
                type="button"
                onClick={() => setUseCount(0)}
                className="mt-0.5 inline-flex items-center gap-1 text-xs text-[#9AA6B2] hover:text-white"
              >
                <RefreshCw className="h-3 w-3" /> Reset siklus
              </button>
            </div>
          </div>

          {/* Spacious 2-Column Component Inspector */}
          <div className="mt-10 grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="flex flex-wrap gap-2">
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
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      activeCategory === cat
                        ? 'bg-[#0C6E83] text-white'
                        : 'text-[#9AA6B2] ring-1 ring-white/15 hover:text-white'
                    }`}
                  >
                    {CATEGORY_LABELS[cat]}
                  </button>
                ))}
              </div>

              <div className="mt-5 divide-y divide-white/10 border-t border-white/10">
                {filteredParts.map((part) => {
                  const active = selectedPartId === part.id
                  return (
                    <button
                      key={part.id}
                      type="button"
                      onClick={() => setSelectedPartId(part.id)}
                      className={`flex w-full items-center justify-between py-3 text-left text-sm transition-colors ${
                        active ? 'text-white' : 'text-[#9AA6B2] hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <span
                          className={`h-2 w-2 rounded-full ${active ? 'bg-[#38BDF8]' : 'bg-white/20'}`}
                        />
                        <span className={active ? 'font-semibold' : ''}>{part.name}</span>
                      </span>
                      {part.gpio && (
                        <span className="font-mono text-[11px] text-[#6E7C8A]">
                          {part.gpio.split(' · ')[0]}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="lg:col-span-7 lg:border-l lg:border-white/10 lg:pl-10">
              {selectedSpec ? (
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#38BDF8]">
                      {CATEGORY_LABELS[selectedSpec.category]}
                    </span>
                    {selectedSpec.gpio && (
                      <span className="font-mono text-xs text-[#9AA6B2]">{selectedSpec.gpio}</span>
                    )}
                  </div>
                  <h3 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
                    {selectedSpec.name}
                  </h3>
                  <p className="mt-3 max-w-[60ch] text-sm leading-relaxed text-[#CBD5E1]">
                    {selectedSpec.summary}
                  </p>
                  {hasSchematic && (
                    <div className="mt-4">
                      <button
                        type="button"
                        onClick={() => setShowMiniSchematic((v) => !v)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium ${
                          showMiniSchematic
                            ? 'bg-[#0C6E83] text-white'
                            : 'bg-white/10 text-[#F4F5F3] hover:bg-white/15'
                        }`}
                      >
                        <CircuitBoard className="h-3.5 w-3.5" />
                        {showMiniSchematic ? 'Tutup Skematik' : 'Lihat Skematik'}
                      </button>
                      {showMiniSchematic && (
                        <MiniComponentSchematic
                          partId={selectedSpec.id}
                          onOpenFull={handleOpenFullSchematic}
                        />
                      )}
                    </div>
                  )}
                  <ul className="mt-6 space-y-2.5 border-t border-white/10 pt-5 text-sm leading-relaxed text-[#9AA6B2]">
                    {selectedSpec.details.map((line, i) => (
                      <li key={i} className="flex gap-3">
                        <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#38BDF8]" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <div>
                  <span className="text-xs font-medium text-[#38BDF8]">Ikhtisar Prototipe</span>
                  <h3 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
                    Unit Lengkap Smart Water Filter
                  </h3>
                  <p className="mt-3 max-w-[60ch] text-sm leading-relaxed text-[#CBD5E1]">
                    Sistem terdiri dari ember sumber eksternal, pompa DC, menara gelas input dengan sensor level HC-SR04, tabung filtrasi 6 lapis gravitasi, gelas output bersih, serta dek elektronik ESP32.
                  </p>
                  <p className="mt-5 border-t border-white/10 pt-4 text-xs text-[#9AA6B2]">
                    Klik salah satu komponen atau pin pada model 3D, atau pilih dari daftar di samping untuk memfokuskan kamera dan melihat skematik pin GPIO.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <ShowcaseSections
        onFocus3DPart={handleFocus3DPart}
        activeWiringPartId={activeWiringPartId}
        onSelectWiringPart={setActiveWiringPartId}
      />
    </div>
  )
}
