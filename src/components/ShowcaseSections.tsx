import { BookOpen, Cpu, Layers, Radio, Smartphone, Monitor, CheckCircle2, XCircle } from 'lucide-react'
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
}

export function ShowcaseSections({ onFocus3DPart }: ShowcaseSectionsProps) {
  const maxTdsScale = 600

  return (
    <div className="mx-auto max-w-6xl space-y-24 px-4 py-16 sm:px-6 lg:px-8">
      {/* 1. Anatomi 6 Lapis Filtrasi */}
      <section id="filtrasi" className="scroll-mt-20">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-[#0C1B2A] sm:text-3xl">
            Urutan 6 lapis filtrasi gravitasi
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#4A6075]">
            Air mengalir dari menara atas melewati enam lapisan media alami secara berurutan tanpa pompa kedua. Klik lapisan mana saja untuk membedahnya di model 3D.
          </p>
        </div>

        <ol className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {FILTER_LAYERS.map((layer) => (
            <li key={layer.partId}>
              <button
                type="button"
                onClick={() => onFocus3DPart(layer.partId, true)}
                className="group flex h-full w-full flex-col justify-between rounded-xl border border-[#DCE5EE] bg-white p-5 text-left transition-colors hover:border-[#0B6E8C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B6E8C]"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm font-semibold text-[#0B6E8C]">
                      Tahap {layer.order}
                    </span>
                    <span
                      className="h-4 w-4 rounded-full border border-black/15"
                      style={{ backgroundColor: layer.colorHex }}
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mt-2 text-lg font-bold text-[#0C1B2A] group-hover:text-[#0B6E8C]">
                    {layer.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#4A6075]">
                    {layer.role}
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-[#EDF2F7] pt-3 text-xs text-[#4A6075]">
                  <span>Target: {layer.targetContaminants}</span>
                  <span className="font-medium text-[#0B6E8C]">Lihat di 3D</span>
                </div>
              </button>
            </li>
          ))}
        </ol>
      </section>

      {/* 2. Arsitektur IoT & Pinout Hardware */}
      <section id="arsitektur" className="scroll-mt-20">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-[#0C1B2A] sm:text-3xl">
            Arsitektur IoT dan pemetaan pin ESP32
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#4A6075]">
            Firmware <code className="rounded bg-[#E2E8F0]/70 px-1.5 py-0.5 text-sm">main.cpp</code> membaca lima sensor tiap 1 detik dengan 50-sample median filter, lalu menyinkronkan data dua arah melalui MQTT dan Blynk.
          </p>
        </div>

        {/* 3-Node Flow */}
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-[#DCE5EE] bg-white p-5">
            <div className="flex items-center gap-2.5 text-[#0B6E8C]">
              <Cpu className="h-5 w-5" />
              <h3 className="font-bold text-[#0C1B2A]">Edge ESP32-WROOM-32</h3>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[#4A6075]">
              Kompensasi suhu 0.02/°C, konversi <code className="font-mono text-xs">EC = TDS / 0.64</code>, proteksi tangki penuh (&le; 5 cm), dan batas pakai filter 50 siklus.
            </p>
          </div>
          <div className="rounded-xl border border-[#DCE5EE] bg-white p-5">
            <div className="flex items-center gap-2.5 text-[#0B6E8C]">
              <Radio className="h-5 w-5" />
              <h3 className="font-bold text-[#0C1B2A]">MQTT Broker & Cloud</h3>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[#4A6075]">
              Publish JSON tiap 1000 ms ke <code className="font-mono text-xs">smartwater/data</code> dan menerima perintah <code className="font-mono text-xs">START_PUMP</code>, <code className="font-mono text-xs">STOP_PUMP</code>, <code className="font-mono text-xs">ALARM_OFF</code>, <code className="font-mono text-xs">RESET_USE_COUNT</code>.
            </p>
          </div>
          <div className="rounded-xl border border-[#DCE5EE] bg-white p-5">
            <div className="flex items-center gap-2.5 text-[#0B6E8C]">
              <div className="flex items-center gap-1">
                <Monitor className="h-5 w-5" />
                <Smartphone className="h-4 w-4" />
              </div>
              <h3 className="font-bold text-[#0C1B2A]">Desktop & Mobile UI</h3>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[#4A6075]">
              Dashboard Python CustomTkinter untuk grafik riwayat siklus filter serta aplikasi Blynk untuk kendali pompa jarak jauh.
            </p>
          </div>
        </div>

        {/* Pinout Table */}
        <div className="mt-6 overflow-x-auto rounded-xl border border-[#DCE5EE] bg-white">
          <table className="w-full min-w-[600px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#DCE5EE] bg-[#F1F5F9] text-xs font-semibold text-[#4A6075]">
                <th className="px-4 py-3">Komponen</th>
                <th className="px-4 py-3">Pin ESP32</th>
                <th className="px-4 py-3">Antarmuka</th>
                <th className="px-4 py-3">Fungsi Utama</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF2F7]">
              {PINOUT_ROWS.map((row) => (
                <tr key={row.component} className="hover:bg-[#F8FAFC]">
                  <td className="px-4 py-3 font-medium text-[#0C1B2A]">{row.component}</td>
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-[#0B6E8C]">{row.pin}</td>
                  <td className="px-4 py-3 font-mono text-xs text-[#4A6075]">{row.protocol}</td>
                  <td className="px-4 py-3 text-[#4A6075]">{row.role}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 3. Validasi Riset ICSE 2025 */}
      <section id="riset" className="scroll-mt-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-[#0C1B2A] sm:text-3xl">
              Validasi pengujian ICSE 2025
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#4A6075]">
              Data tabel pengujian dua tahap terhadap standar air siap pakai US EPA SMCL (&lt; 500 ppm). Kegagalan Tahap I mendorong redesain susunan filter menjadi 6 lapis.
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs font-medium text-[#4A6075]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#D97706]" /> Input (Air Kotor)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#0B6E8C]" /> Output (Hasil Filtrasi)
            </span>
          </div>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {ICSE_RESULTS.map((item) => {
            const deltaPct = Math.round(((item.tdsIn - item.tdsOut) / item.tdsIn) * 1000) / 10
            const inWidth = Math.min(100, (item.tdsIn / maxTdsScale) * 100)
            const outWidth = Math.min(100, (item.tdsOut / maxTdsScale) * 100)
            const epaLinePos = (500 / maxTdsScale) * 100

            return (
              <div
                key={item.id}
                className={`rounded-xl border bg-white p-5 ${
                  item.passed ? 'border-[#DCE5EE]' : 'border-[#F59E0B]/60 bg-[#FFFBEB]/40'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-[#4A6075]">{item.stage}</p>
                    <h3 className="mt-0.5 text-base font-bold text-[#0C1B2A]">{item.label}</h3>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      item.passed
                        ? 'bg-[#DCFCE7] text-[#15803D]'
                        : 'bg-[#FEF3C7] text-[#B45309]'
                    }`}
                  >
                    {item.passed ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                    {item.passed ? `Turun ${deltaPct}%` : 'Gagal'}
                  </span>
                </div>

                {/* Comparative Bars with 500 ppm EPA threshold */}
                <div className="relative mt-4 space-y-2.5">
                  <div
                    className="pointer-events-none absolute top-0 bottom-0 border-r border-dashed border-[#DC2626]/60"
                    style={{ left: `${epaLinePos}%` }}
                    title="Batas US EPA 500 ppm"
                  />
                  <div>
                    <div className="mb-1 flex justify-between font-mono text-xs text-[#4A6075]">
                      <span>Input ({item.clarityBefore})</span>
                      <span className="font-semibold text-[#0C1B2A]">
                        {item.tdsIn} ppm · {item.ecIn} µS/cm
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                      <div
                        className="h-full rounded-full bg-[#D97706]"
                        style={{ width: `${inWidth}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="mb-1 flex justify-between font-mono text-xs text-[#4A6075]">
                      <span>Output ({item.clarityAfter})</span>
                      <span className="font-semibold text-[#0C1B2A]">
                        {item.tdsOut} ppm · {item.ecOut} µS/cm
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                      <div
                        className={`h-full rounded-full ${item.passed ? 'bg-[#0B6E8C]' : 'bg-[#DC2626]'}`}
                        style={{ width: `${outWidth}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between text-xs text-[#4A6075]">
                  <span className="font-mono">
                    Suhu: {item.tempIn}°C ke {item.tempOut}°C
                  </span>
                  <span className="font-mono text-[#DC2626]/80">Garis batas: 500 ppm</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#4A6075]">{item.note}</p>
              </div>
            )
          })}
        </div>

        {/* Verified Book of Abstracts Citation Card */}
        <article className="mt-6 rounded-xl border border-[#DCE5EE] bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EDF2F7] pb-3">
            <div className="flex items-center gap-2 text-[#0B6E8C]">
              <BookOpen className="h-4 w-4" />
              <span className="text-xs font-semibold">{ICSE_PUBLICATION.type}</span>
            </div>
            <span className="rounded bg-[#F1F5F9] px-2 py-0.5 font-mono text-xs font-semibold text-[#0C1B2A]">
              {ICSE_PUBLICATION.abstractId} · {ICSE_PUBLICATION.date}
            </span>
          </div>

          <h3 className="mt-3 text-base font-bold leading-snug text-[#0C1B2A] sm:text-lg">
            {ICSE_PUBLICATION.title}
          </h3>
          <p className="mt-1 text-xs font-medium text-[#0B6E8C]">
            {ICSE_PUBLICATION.conference} — {ICSE_PUBLICATION.organizer}
          </p>

          <p className="mt-3 text-xs leading-relaxed text-[#0C1B2A]">
            <span className="font-semibold text-[#4A6075]">Penulis (9): </span>
            {ICSE_PUBLICATION.authors.join(', ')}
          </p>

          <ul className="mt-2 space-y-0.5 text-xs text-[#4A6075]">
            {ICSE_PUBLICATION.affiliations.map((aff) => (
              <li key={aff}>{aff}</li>
            ))}
          </ul>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#EDF2F7] pt-3">
            <div className="flex flex-wrap gap-1.5">
              {ICSE_PUBLICATION.keywords.map((kw) => (
                <span
                  key={kw}
                  className="rounded-md bg-[#F7FAFC] px-2 py-0.5 font-mono text-[11px] text-[#4A6075] ring-1 ring-[#DCE5EE]"
                >
                  {kw}
                </span>
              ))}
            </div>
            <span className="text-[11px] text-[#4A6075]">
              *Corresponding author: {ICSE_PUBLICATION.correspondingAuthor}
            </span>
          </div>
        </article>
      </section>

      {/* 4. Dokumentasi Prototipe Asli & Tim */}
      <section id="dokumentasi" className="scroll-mt-20">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-[#0C1B2A] sm:text-3xl">
            Prototipe fisik asli dan tim pengembang
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#4A6075]">
            Dokumentasi perangkat keras nyata yang dipamerkan pada Expo UINIC 7.0 oleh Kelompok 3, Program Studi Informatika, Fakultas Sains dan Teknologi, UIN Sunan Kalijaga Yogyakarta.
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PRODUCT_PHOTOS.map((photo) => (
            <figure
              key={photo.src}
              className="overflow-hidden rounded-xl border border-[#DCE5EE] bg-white"
            >
              <div className="aspect-[4/5] w-full overflow-hidden bg-[#0C1B2A]">
                <img
                  src={photo.src}
                  alt={photo.title}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <figcaption className="p-3.5">
                <p className="text-sm font-bold text-[#0C1B2A]">{photo.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-[#4A6075]">{photo.caption}</p>
              </figcaption>
            </figure>
          ))}
        </div>

        {/* Team Roster */}
        <div className="mt-10 rounded-xl border border-[#DCE5EE] bg-white p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#EDF2F7] pb-4">
            <h3 className="text-lg font-bold text-[#0C1B2A]">Kelompok 3 — PPDE Informatika</h3>
            <p className="text-sm text-[#4A6075]">
              Dosen Pengampu: <span className="font-semibold text-[#0C1B2A]">Muhammad Galih Wonoseto</span>
            </p>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TEAM_MEMBERS.map((m) => (
              <div key={m.nim} className="flex flex-col rounded-lg bg-[#F7FAFC] p-3.5">
                <span className="font-bold text-[#0C1B2A]">{m.name}</span>
                <span className="mt-0.5 font-mono text-xs text-[#0B6E8C]">{m.nim}</span>
                <span className="mt-1 text-xs text-[#4A6075]">{m.role}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-[#DCE5EE] pt-8 pb-4 text-xs text-[#4A6075] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-[#0B6E8C]" />
          <span>Smart Water Filter IoT — Digital Twin & Dokumentasi Riset ICSE 2025</span>
        </div>
        <span>UIN Sunan Kalijaga Yogyakarta</span>
      </footer>
    </div>
  )
}
