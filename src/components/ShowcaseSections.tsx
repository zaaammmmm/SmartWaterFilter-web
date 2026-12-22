import { ArrowUpRight } from 'lucide-react'
import { Reveal } from './Reveal'
import { WiringSchematic } from './WiringSchematic'
import {
  FILTER_LAYERS,
  ICSE_PUBLICATION,
  ICSE_RESULTS,
  PINOUT_ROWS,
  PRODUCT_PHOTOS,
  TEAM_MEMBERS,
} from '../data/projectData'

interface ShowcaseSectionsProps {
  onFocus3DPart: (partId: string, explode?: boolean) => void
  activeWiringPartId: string | null
  onSelectWiringPart: (partId: string | null) => void
}

export function ShowcaseSections({
  onFocus3DPart,
  activeWiringPartId,
  onSelectWiringPart,
}: ShowcaseSectionsProps) {
  const maxTdsScale = 600
  const epaLinePos = (500 / maxTdsScale) * 100

  return (
    <div className="mx-auto max-w-6xl space-y-20 px-4 py-16 sm:space-y-28 sm:px-6 sm:py-24 lg:space-y-40 lg:px-8 lg:py-36">
      {/* 3. Urutan 6 Lapis Filtrasi Gravitasi (Sticky Editorial Sequence) */}
      <section id="filtrasi" className="scroll-mt-24">
        <div className="grid gap-8 sm:gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
            <Reveal>
              <h2 className="font-display text-2xl leading-[1.12] font-bold text-[#101418] sm:text-4xl">
                Enam lapis filtrasi gravitasi
              </h2>
              <p className="mt-3 max-w-[38ch] text-sm leading-relaxed text-[#53606E] sm:mt-5 sm:text-base">
                Air turun dari menara atas melewati enam media penyaring tanpa pompa tambahan. Pilih lapisan untuk membuka potongan 3D-nya.
              </p>
            </Reveal>
          </div>

          <ol className="divide-y divide-[#D8DDD8] border-y border-[#D8DDD8] lg:col-span-8">
            {FILTER_LAYERS.map((layer, idx) => (
              <li key={layer.partId}>
                <Reveal delayMs={idx * 45}>
                  <button
                    type="button"
                    onClick={() => onFocus3DPart(layer.partId, true)}
                    className="group grid w-full grid-cols-12 items-baseline gap-x-3 gap-y-2 py-5 text-left transition-colors hover:bg-black/[0.02] sm:gap-4 sm:py-6"
                  >
                    <span className="col-span-2 font-mono text-xs text-[#53606E] sm:col-span-1">
                      0{layer.order}
                    </span>
                    <div className="col-span-10 sm:col-span-8">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="h-3 w-3 shrink-0 rounded-full border border-black/15"
                          style={{ backgroundColor: layer.colorHex }}
                          aria-hidden="true"
                        />
                        <h3 className="text-lg font-semibold text-[#101418] group-hover:text-[#0C6E83]">
                          {layer.name}
                        </h3>
                      </div>
                      <p className="mt-1.5 max-w-[56ch] text-sm leading-relaxed text-[#53606E]">
                        {layer.role}
                      </p>
                    </div>
                    <div className="col-span-10 col-start-3 flex items-center justify-between sm:col-span-3 sm:col-start-auto sm:flex-col sm:items-end">
                      <span className="text-xs text-[#53606E]">{layer.targetContaminants}</span>
                      <span className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-[#0C6E83]">
                        Bedah di 3D <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </button>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 4. Arsitektur IoT & Pinout ESP32 (Asymmetric Split) */}
      <section id="arsitektur" className="scroll-mt-24">
        <Reveal>
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl leading-[1.12] font-bold text-[#101418] sm:text-4xl">
              Arsitektur IoT dan pemetaan pin
            </h2>
            <p className="mt-3 max-w-[60ch] text-sm leading-relaxed text-[#53606E] sm:mt-4 sm:text-base">
              Firmware <code className="text-[#101418]">main.cpp</code> membaca lima sensor tiap 1000 ms dengan 50-sample median filter, lalu menyinkronkan telemetri dua arah lewat MQTT dan Blynk.
            </p>
          </div>
        </Reveal>

        {/* Interactive Pin-to-Pin Schematic */}
        <Reveal delayMs={60} className="mt-8 sm:mt-12">
          <WiringSchematic
            activePartId={activeWiringPartId}
            onSelectPart={onSelectWiringPart}
          />
        </Reveal>

        <div className="mt-10 grid gap-10 sm:mt-14 sm:gap-14 lg:grid-cols-12">
          {/* Left: Structured IoT Data & Control Pipeline */}
          <div className="space-y-6 border-l border-[#D8DDD8] pl-4 sm:space-y-7 sm:pl-6 lg:col-span-5">
            <Reveal>
              <div>
                <p className="font-mono text-xs text-[#0C6E83]">01 · Akuisisi Edge (1000 ms)</p>
                <h3 className="mt-1 text-base font-semibold text-[#101418]">ESP32-WROOM-32</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#53606E]">
                  ADC 12-bit membaca 50 sampel dengan median filter (tolak noise jika <code className="text-xs">stdDev &gt; 150</code>), kompensasi suhu <code className="text-xs">0.02/°C</code>, dan konversi <code className="text-xs">EC = TDS / 0.64</code>.
                </p>
                <p className="mt-2 font-mono text-[11px] text-[#53606E]">
                  Auto-stop: jarak &le; 5 cm · TDS &gt; 1000 ppm · siklus &ge; 50x
                </p>
              </div>
            </Reveal>
            <Reveal delayMs={70}>
              <div>
                <p className="font-mono text-xs text-[#0C6E83]">02 · Protokol Dua Arah</p>
                <h3 className="mt-1 text-base font-semibold text-[#101418]">MQTT Broker & Blynk Cloud</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#53606E]">
                  Publish JSON 512-byte ke <code className="text-xs">smartwater/data</code> pada <code className="text-xs">broker.emqx.io:1883</code> (QoS 0), plus kanal perintah <code className="text-xs">smartwater/control</code> dan pin virtual Blynk <code className="text-xs">V0 / V1</code>.
                </p>
                <p className="mt-2 font-mono text-[11px] text-[#53606E]">
                  Cmd: START_PUMP · STOP_PUMP · ALARM_OFF · RESET_USE_COUNT
                </p>
              </div>
            </Reveal>
            <Reveal delayMs={140}>
              <div>
                <p className="font-mono text-xs text-[#0C6E83]">03 · Antarmuka Operator</p>
                <h3 className="mt-1 text-base font-semibold text-[#101418]">Dashboard Python & Mobile</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#53606E]">
                  Aplikasi desktop <code className="text-xs">dashboard_ui.py</code> (CustomTkinter + Matplotlib) memplot riwayat siklus filter dan kontrol pompa bersama aplikasi Blynk iOS/Android.
                </p>
              </div>
            </Reveal>
          </div>

          {/* Right: Interactive Hairline Pinout Ledger synced with SVG schematic */}
          <Reveal delayMs={90} className="lg:col-span-7">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#53606E]">
              <span className="font-medium text-[#101418]">Tabel Pemetaan Pinout</span>
              <span>Klik baris untuk menyorot kabel pada skematik</span>
            </div>
            <div>
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#101418] text-xs font-medium text-[#53606E]">
                    <th className="py-3 pr-3 sm:pr-4">Komponen</th>
                    <th className="py-3 pr-3 sm:pr-4">Pin</th>
                    <th className="hidden py-3 pr-4 sm:table-cell">Protokol</th>
                    <th className="hidden py-3 md:table-cell">Peran</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D8DDD8]">
                  {PINOUT_ROWS.map((row) => {
                    const active = activeWiringPartId === row.partId
                    return (
                      <tr
                        key={row.component}
                        onClick={() => onSelectWiringPart(active ? null : row.partId)}
                        className={`cursor-pointer transition-colors ${
                          active ? 'bg-[#0C6E83]/12' : 'hover:bg-black/[0.025]'
                        }`}
                      >
                        <td className="py-3 pr-3 font-medium text-[#101418] sm:py-3.5 sm:pr-4">
                          <div>{row.component}</div>
                          <div className="mt-0.5 text-[11px] font-normal text-[#53606E] md:hidden">
                            {row.role}
                          </div>
                        </td>
                        <td className="py-3 pr-2 font-mono text-xs font-semibold text-[#0C6E83] tabular-nums sm:py-3.5 sm:pr-4">
                          <div>{row.pin}</div>
                          <div className="mt-0.5 font-normal text-[10px] text-[#53606E] sm:hidden">
                            {row.protocol}
                          </div>
                        </td>
                        <td className="hidden py-3.5 pr-4 font-mono text-xs text-[#53606E] sm:table-cell">
                          {row.protocol}
                        </td>
                        <td className="hidden py-3.5 text-xs text-[#53606E] md:table-cell">{row.role}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 5. Validasi Riset ICSE 2025 & Sitasi ID 81 */}
      <section id="riset" className="scroll-mt-24">
        <Reveal>
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end sm:gap-6">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl leading-[1.12] font-bold text-[#101418] sm:text-4xl">
                Validasi pengujian ICSE 2025
              </h2>
              <p className="mt-3 max-w-[60ch] text-sm leading-relaxed text-[#53606E] sm:mt-4 sm:text-base">
                Perbandingan TDS dan EC sebelum dan sesudah filtrasi terhadap ambang batas US EPA SMCL (500 ppm). Kegagalan Tahap I memicu redesain susunan filter menjadi 6 lapis.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs text-[#53606E] sm:gap-5">
              <span className="inline-flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#B86B21]" /> Input
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#0C6E83]" /> Output
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-3 border-r border-dashed border-[#DC2626]" /> 500 ppm EPA
              </span>
            </div>
          </div>
        </Reveal>

        {/* Hairline Comparative Ledger (Zero Box Grid) */}
        <div className="mt-12 divide-y divide-[#D8DDD8] border-y border-[#D8DDD8]">
          {ICSE_RESULTS.map((item, idx) => {
            const deltaPct = Math.round(((item.tdsIn - item.tdsOut) / item.tdsIn) * 1000) / 10
            const inWidth = Math.min(100, (item.tdsIn / maxTdsScale) * 100)
            const outWidth = Math.min(100, (item.tdsOut / maxTdsScale) * 100)

            return (
              <Reveal key={item.id} delayMs={idx * 55}>
                <div className="grid gap-6 py-7 lg:grid-cols-12 lg:items-center">
                  <div className="lg:col-span-4">
                    <p className="font-mono text-[11px] text-[#53606E]">{item.stage}</p>
                    <h3 className="mt-1 text-base font-semibold text-[#101418]">{item.label}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#53606E]">{item.note}</p>
                  </div>

                  <div className="relative space-y-3 lg:col-span-6">
                    <div
                      className="pointer-events-none absolute top-0 bottom-0 border-r border-dashed border-[#DC2626]/60"
                      style={{ left: `${epaLinePos}%` }}
                      title="Batas US EPA 500 ppm"
                    />
                    <div>
                      <div className="mb-1 flex justify-between font-mono text-xs text-[#53606E] tabular-nums">
                        <span>Input · {item.clarityBefore}</span>
                        <span className="text-[#101418]">
                          {item.tdsIn} ppm ({item.ecIn} µS/cm)
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-[#E3E7E3]">
                        <div
                          className="h-full rounded-full bg-[#B86B21]"
                          style={{ width: `${inWidth}%` }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="mb-1 flex justify-between font-mono text-xs text-[#53606E] tabular-nums">
                        <span>Output · {item.clarityAfter}</span>
                        <span className="font-semibold text-[#101418]">
                          {item.tdsOut} ppm ({item.ecOut} µS/cm)
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-[#E3E7E3]">
                        <div
                          className={`h-full rounded-full ${item.passed ? 'bg-[#0C6E83]' : 'bg-[#DC2626]'}`}
                          style={{ width: `${outWidth}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-baseline justify-between lg:col-span-2 lg:flex-col lg:items-end">
                    <span
                      className={`font-mono text-sm font-semibold tabular-nums ${
                        item.passed ? 'text-[#15803D]' : 'text-[#DC2626]'
                      }`}
                    >
                      {item.passed ? `−${deltaPct}%` : 'Gagal'}
                    </span>
                    <span className="font-mono text-xs text-[#53606E] tabular-nums">
                      {item.tempIn}° → {item.tempOut}°C
                    </span>
                  </div>
                </div>
              </Reveal>
            )
          })}
        </div>

        {/* Academic Publication Sheet — Book of Abstracts ID 81 */}
        <Reveal delayMs={80}>
          <article className="mt-10 rounded-xl border border-[#C6CDC6] bg-white/70 p-5 sm:mt-14 sm:p-10">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D8DDD8] pb-4 text-xs">
              <span className="font-mono font-medium text-[#0C6E83]">{ICSE_PUBLICATION.type}</span>
              <span className="font-mono text-[#53606E]">
                {ICSE_PUBLICATION.abstractId} · {ICSE_PUBLICATION.date}
              </span>
            </div>

            <h3 className="mt-5 font-display text-xl leading-snug font-bold text-[#101418] sm:text-2xl">
              {ICSE_PUBLICATION.title}
            </h3>
            <p className="mt-2 text-sm text-[#53606E]">
              {ICSE_PUBLICATION.conference} — {ICSE_PUBLICATION.organizer}
            </p>

            <p className="mt-5 max-w-[75ch] text-xs leading-relaxed text-[#101418]">
              <span className="font-semibold text-[#53606E]">Penulis (9): </span>
              {ICSE_PUBLICATION.authors.join(', ')}
            </p>

            <ul className="mt-2.5 space-y-1 text-xs text-[#53606E]">
              {ICSE_PUBLICATION.affiliations.map((aff) => (
                <li key={aff}>{aff}</li>
              ))}
            </ul>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#D8DDD8] pt-4 text-xs text-[#53606E]">
              <span className="font-mono">{ICSE_PUBLICATION.keywords.join(' · ')}</span>
              <span>*Corresponding author: {ICSE_PUBLICATION.correspondingAuthor}</span>
            </div>
          </article>
        </Reveal>
      </section>

      {/* 6. Dokumentasi Fisik & Tim Kelompok 3 */}
      <section id="dokumentasi" className="scroll-mt-24">
        <Reveal>
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl leading-[1.12] font-bold text-[#101418] sm:text-4xl">
              Prototipe fisik dan tim pengembang
            </h2>
            <p className="mt-3 max-w-[60ch] text-sm leading-relaxed text-[#53606E] sm:mt-4 sm:text-base">
              Dokumentasi unit perangkat keras nyata yang dipamerkan pada Expo UINIC 7.0 oleh Kelompok 3, Program Studi Informatika, UIN Sunan Kalijaga Yogyakarta.
            </p>
          </div>
        </Reveal>

        {/* Asymmetric Editorial Photo Spread */}
        <div className="mt-8 grid gap-6 sm:mt-12 lg:grid-cols-12">
          <Reveal variant="clip" className="lg:col-span-6">
            <figure>
              <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#101418] sm:aspect-[4/5]">
                <img
                  src={PRODUCT_PHOTOS[1].src}
                  alt={PRODUCT_PHOTOS[1].title}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <figcaption className="mt-3">
                <p className="text-sm font-semibold text-[#101418]">{PRODUCT_PHOTOS[1].title}</p>
                <p className="mt-0.5 text-xs text-[#53606E]">{PRODUCT_PHOTOS[1].caption}</p>
              </figcaption>
            </figure>
          </Reveal>

          <div className="grid gap-6 sm:grid-cols-2 lg:col-span-6">
            {[PRODUCT_PHOTOS[2], PRODUCT_PHOTOS[3]].map((photo, idx) => (
              <Reveal key={photo.src} variant="clip" delayMs={80 + idx * 70}>
                <figure>
                  <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#101418] sm:aspect-[4/5]">
                    <img
                      src={photo.src}
                      alt={photo.title}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <figcaption className="mt-3">
                    <p className="text-sm font-semibold text-[#101418]">{photo.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#53606E]">{photo.caption}</p>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>

        {/* Hairline Typographic Team Roster */}
        <Reveal delayMs={80}>
          <div className="mt-20 border-t border-[#101418] pt-8">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-lg font-semibold text-[#101418]">Kelompok 3 — PPDE Informatika</h3>
              <p className="text-sm text-[#53606E]">
                Dosen Pengampu: <span className="font-medium text-[#101418]">Muhammad Galih Wonoseto</span>
              </p>
            </div>

            <div className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
              {TEAM_MEMBERS.map((m) => (
                <div key={m.nim} className="border-t border-[#D8DDD8] pt-3.5">
                  <p className="font-semibold text-[#101418]">{m.name}</p>
                  <p className="mt-0.5 font-mono text-xs text-[#0C6E83]">{m.nim}</p>
                  <p className="mt-1 text-xs text-[#53606E]">{m.role}</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-[#D8DDD8] pt-8 text-xs text-[#53606E]">
        <span>Smart Water Filter IoT · Digital Twin & Dokumentasi ICSE 2025</span>
        <span>UIN Sunan Kalijaga Yogyakarta</span>
      </footer>
    </div>
  )
}
