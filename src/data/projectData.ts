export type PartCategory = 'electronics' | 'sensor' | 'filter' | 'vessel'

export interface ComponentSpec {
  id: string
  name: string
  shortLabel: string
  category: PartCategory
  gpio?: string
  summary: string
  details: string[]
  cameraTarget: [number, number, number]
  cameraPos: [number, number, number]
  colorHex: string
}

export interface FilterLayerSpec {
  order: number
  partId: string
  name: string
  role: string
  targetContaminants: string
  colorHex: string
  height: number
}

export interface TestSampleResult {
  id: string
  label: string
  stage: 'Tahap I (Sebelum Redesain)' | 'Tahap II (Filter 6 Lapis)'
  tdsIn: number
  tdsOut: number
  ecIn: number
  ecOut: number
  tempIn: number
  tempOut: number
  clarityBefore: string
  clarityAfter: string
  passed: boolean
  note: string
}

export interface TeamMember {
  name: string
  nim: string
  role: string
}

export interface ProductPhoto {
  src: string
  title: string
  caption: string
}

export const COMPONENT_SPECS: Record<string, ComponentSpec> = {
  esp32: {
    id: 'esp32',
    name: 'ESP32-WROOM-32',
    shortLabel: 'ESP32',
    category: 'electronics',
    gpio: 'WiFi 2.4 GHz · 12-bit ADC',
    summary: 'Mikrokontroler utama pengendali pompa, pembaca sensor ganda, dan gerbang komunikasi MQTT serta Blynk.',
    details: [
      'Membaca 2 sensor TDS (ADC1_CH6 & CH7), 2 sensor suhu 1-Wire, dan 1 ultrasonik tiap 1000 ms.',
      'Menerapkan 50-sample median filter dengan penolakan noise (stdDev > 150) saat pompa menyala.',
      'Memublikasikan JSON ke broker.emqx.io:1883 pada topik smartwater/data.',
    ],
    cameraTarget: [0.55, 0.95, 0.25],
    cameraPos: [2.2, 2.2, 2.3],
    colorHex: '#1E293B',
  },
  relay: {
    id: 'relay',
    name: 'Modul Relay 1-Channel',
    shortLabel: 'Relay',
    category: 'electronics',
    gpio: 'GPIO 25 (Active HIGH)',
    summary: 'Saklar elektronik pengisolasi yang menyalakan dan memutus arus DC Water Pump secara otomatis.',
    details: [
      'Memutus pompa otomatis saat tangki penuh (jarak <= 5 cm), TDS output > 1000 ppm, atau batas 50 siklus tercapai.',
      'Setiap transisi ON ke OFF menambah penghitung useCount untuk predictive maintenance filter.',
    ],
    cameraTarget: [0.22, 0.96, 0.15],
    cameraPos: [1.8, 2.1, 2.1],
    colorHex: '#0B6E8C',
  },
  pump: {
    id: 'pump',
    name: 'DC Water Pump Mini',
    shortLabel: 'Pompa DC',
    category: 'electronics',
    gpio: 'Via Relay GPIO 25',
    summary: 'Pompa air mini yang menyedot air baku dari ember eksternal menuju gelas input di puncak menara.',
    details: [
      'Terpasang pada dek tengah di samping menara agar jalur selang naik ke gelas input tetap stabil.',
      'Memberi jeda stabilisasi pembacaan TDS selama 5 detik setelah ON dan 3 detik setelah OFF.',
    ],
    cameraTarget: [0.45, 1.05, -0.22],
    cameraPos: [2.3, 2.0, 1.8],
    colorHex: '#E2E8F0',
  },
  buzzer: {
    id: 'buzzer',
    name: 'Buzzer Alarm Aktif',
    shortLabel: 'Buzzer',
    category: 'electronics',
    gpio: 'GPIO 5',
    summary: 'Peringatan audio langsung ketika tangki penuh, kualitas output melewati ambang batas, atau filter perlu diganti.',
    details: [
      'Dapat dimatikan jarak jauh melalui perintah MQTT ALARM_OFF dari dashboard desktop.',
    ],
    cameraTarget: [0.78, 0.96, 0.35],
    cameraPos: [2.2, 2.0, 2.1],
    colorHex: '#0F172A',
  },
  led: {
    id: 'led',
    name: 'LED Indikator Status',
    shortLabel: 'LED',
    category: 'electronics',
    gpio: 'GPIO 2',
    summary: 'Lampu indikator visual yang menyala sinkron dengan status operasional pompa.',
    details: [
      'Memberi umpan balik instan di perangkat keras saat perintah START_PUMP atau STOP_PUMP diterima.',
    ],
    cameraTarget: [0.85, 0.96, 0.15],
    cameraPos: [2.2, 2.0, 2.0],
    colorHex: '#15803D',
  },
  hcsr04: {
    id: 'hcsr04',
    name: 'Sensor Ultrasonik HC-SR04',
    shortLabel: 'HC-SR04',
    category: 'sensor',
    gpio: 'TRIG GPIO 13 · ECHO GPIO 12',
    summary: 'Mengukur jarak permukaan air di gelas input untuk mencegah luapan dan mendeteksi air rendah.',
    details: [
      'Mengonversi durasi pulsa pantulan suara (0.0343 cm/µs ÷ 2) menjadi jarak sentimeter.',
      'Jarak <= 5 cm memicu status PENUH (pompa OFF + alarm ON); >= 10 cm memicu status RENDAH.',
    ],
    cameraTarget: [0.22, 3.35, -0.45],
    cameraPos: [2.2, 3.8, 2.0],
    colorHex: '#0284C7',
  },
  'tds-input': {
    id: 'tds-input',
    name: 'Sensor TDS / EC Input',
    shortLabel: 'TDS Input',
    category: 'sensor',
    gpio: 'GPIO 34 (ADC1_CH6)',
    summary: 'Mengukur konsentrasi zat padat terlarut (ppm) dan konduktivitas listrik (µS/cm) air kotor sebelum filtrasi.',
    details: [
      'Menggunakan faktor kalibrasi K = 0.25 dengan kompensasi suhu 0.02/°C terhadap referensi 25°C.',
      'Mendeteksi apakah probe tercelup air (rentang valid ADC 150–3900) sebelum menghitung efisiensi.',
    ],
    cameraTarget: [0.12, 2.85, -0.45],
    cameraPos: [2.0, 3.3, 2.0],
    colorHex: '#D97706',
  },
  'ds18b20-input': {
    id: 'ds18b20-input',
    name: 'Sensor Suhu DS18B20 Input',
    shortLabel: 'Suhu Input',
    category: 'sensor',
    gpio: 'GPIO 32 (1-Wire Digital)',
    summary: 'Probe tahan air pengukur temperatur air baku untuk kompensasi akurasi pembacaan TDS input.',
    details: [
      'Dikonfigurasi pada resolusi 10-bit (waktu konversi 187 ms) secara non-blocking agar loop IoT tetap responsif.',
    ],
    cameraTarget: [0.34, 2.85, -0.45],
    cameraPos: [2.1, 3.3, 2.0],
    colorHex: '#94A3B8',
  },
  'tds-output': {
    id: 'tds-output',
    name: 'Sensor TDS / EC Output',
    shortLabel: 'TDS Output',
    category: 'sensor',
    gpio: 'GPIO 35 (ADC1_CH7)',
    summary: 'Memverifikasi kemurnian air bersih hasil filtrasi 6 lapis secara real-time di gelas output.',
    details: [
      'Menghitung efisiensi filtrasi: ((TDS_in - TDS_out) / TDS_in) × 100%.',
      'Menargetkan standar US EPA SMCL < 500 ppm (kategori Siap Pakai 300–500 ppm).',
    ],
    cameraTarget: [-1.15, 0.55, 0.28],
    cameraPos: [-2.6, 1.5, 2.2],
    colorHex: '#0B6E8C',
  },
  'ds18b20-output': {
    id: 'ds18b20-output',
    name: 'Sensor Suhu DS18B20 Output',
    shortLabel: 'Suhu Output',
    category: 'sensor',
    gpio: 'GPIO 33 (1-Wire Digital)',
    summary: 'Memantau suhu air hasil filtrasi sekaligus mengompensasi pembacaan TDS output.',
    details: [
      'Pada uji sampel air bata merah panas (33°C), sensor mencatat penurunan suhu hingga 29.2°C setelah melewati media filter.',
    ],
    cameraTarget: [-0.95, 0.55, 0.28],
    cameraPos: [-2.4, 1.5, 2.2],
    colorHex: '#64748B',
  },
  'layer-1-sponge-top': {
    id: 'layer-1-sponge-top',
    name: 'Lapis 1: Busa Filter Atas',
    shortLabel: '1. Busa Atas',
    category: 'filter',
    summary: 'Pre-filter mekanik pertama yang menjebak kotoran kasar dan sedang agar lapisan di bawahnya tidak cepat tersumbat.',
    details: [
      'Struktur berpori menahan daun, serpihan besar, dan gumpalan lumpur awal.',
    ],
    cameraTarget: [-0.72, 2.02, -0.25],
    cameraPos: [-2.4, 2.5, 1.7],
    colorHex: '#E2E8F0',
  },
  'layer-2-charcoal': {
    id: 'layer-2-charcoal',
    name: 'Lapis 2: Arang Aktif',
    shortLabel: '2. Arang Aktif',
    category: 'filter',
    summary: 'Media adsorpsi utama untuk menyerap bau, warna pekat, klorin, zat organik, dan logam berat.',
    details: [
      'Memiliki luas permukaan 500–3000 m²/gram; peningkatan porsi arang menjadi kunci keberhasilan pengujian Tahap II.',
    ],
    cameraTarget: [-0.72, 1.85, -0.25],
    cameraPos: [-2.4, 2.2, 1.7],
    colorHex: '#1F2937',
  },
  'layer-3-sponge-mid': {
    id: 'layer-3-sponge-mid',
    name: 'Lapis 3: Busa Filter Tengah',
    shortLabel: '3. Busa Tengah',
    category: 'filter',
    summary: 'Penyekat mekanik lanjutan yang menahan serpihan halus arang sebelum air masuk ke lapisan mineral.',
    details: [
      'Mencegah bubuk arang terbawa turun dan mencemari lapisan kerikil serta pasir putih.',
    ],
    cameraTarget: [-0.72, 1.68, -0.25],
    cameraPos: [-2.4, 2.0, 1.7],
    colorHex: '#CBD5E1',
  },
  'layer-4-gravel': {
    id: 'layer-4-gravel',
    name: 'Lapis 4: Batu Kerikil',
    shortLabel: '4. Batu Kerikil',
    category: 'filter',
    summary: 'Menyaring sedimen berukuran sedang sekaligus mendistribusikan aliran air secara merata ke pasir.',
    details: [
      'Menjaga laju perkolasi stabil sehingga lapisan pasir halus tidak tergerus atau tersumbat.',
    ],
    cameraTarget: [-0.72, 1.5, -0.25],
    cameraPos: [-2.4, 1.8, 1.7],
    colorHex: '#78716C',
  },
  'layer-5-sand': {
    id: 'layer-5-sand',
    name: 'Lapis 5: Pasir Putih (Silika)',
    shortLabel: '5. Pasir Putih',
    category: 'filter',
    summary: 'Pori-pori mikroskopis pasir menjebak lumpur halus, partikel tersuspensi, dan penyebab kekeruhan.',
    details: [
      'Teknologi filtrasi pasir silika telah terbukti efektif menjernihkan air secara fisik sejak 1804.',
    ],
    cameraTarget: [-0.72, 1.32, -0.25],
    cameraPos: [-2.4, 1.6, 1.7],
    colorHex: '#E7D7B9',
  },
  'layer-6-cotton': {
    id: 'layer-6-cotton',
    name: 'Lapis 6: Kapas (Polishing Akhir)',
    shortLabel: '6. Kapas',
    category: 'filter',
    summary: 'Tahap penyaringan terakhir untuk menangkap partikel paling halus sebelum air mengalir ke gelas bersih.',
    details: [
      'Serat rapat kapas menghasilkan keluaran visual jernih sebelum diuji oleh sensor TDS Output.',
    ],
    cameraTarget: [-0.72, 1.15, -0.25],
    cameraPos: [-2.4, 1.4, 1.7],
    colorHex: '#F8FAFC',
  },
  bucket: {
    id: 'bucket',
    name: 'Ember Air Kotor (Sumber Eksternal)',
    shortLabel: 'Ember Kotor',
    category: 'vessel',
    summary: 'Wadah eksternal di samping papan diorama yang menampung sampel air baku sebelum dipompa.',
    details: [
      'Terhubung melalui selang hisap bening menuju DC Water Pump.',
    ],
    cameraTarget: [2.1, 0.55, -0.2],
    cameraPos: [3.8, 1.8, 2.2],
    colorHex: '#92400E',
  },
  'input-glass': {
    id: 'input-glass',
    name: 'Gelas Input (Menara Kotor)',
    shortLabel: 'Gelas Input',
    category: 'vessel',
    summary: 'Wadah penampungan sementara di puncak tiang hitam untuk pengukuran kualitas awal dan penggerak aliran gravitasi.',
    details: [
      'Ketinggian menara memanfaatkan gravitasi agar air mengalir otomatis melewati tabung filter 6 lapis tanpa pompa kedua.',
    ],
    cameraTarget: [0.22, 2.8, -0.45],
    cameraPos: [2.2, 3.2, 2.3],
    colorHex: '#B45309',
  },
  'output-glass': {
    id: 'output-glass',
    name: 'Gelas Output (Air Bersih)',
    shortLabel: 'Gelas Bersih',
    category: 'vessel',
    summary: 'Wadah penampungan akhir air hasil filtrasi yang dipantau langsung oleh sensor TDS dan suhu output.',
    details: [
      'Menampung air siap pakai dengan target TDS < 500 ppm sesuai pedoman US EPA SMCL.',
    ],
    cameraTarget: [-1.05, 0.45, 0.28],
    cameraPos: [-2.5, 1.4, 2.3],
    colorHex: '#0EA5E9',
  },
}

export const FILTER_LAYERS: FilterLayerSpec[] = [
  {
    order: 1,
    partId: 'layer-1-sponge-top',
    name: 'Busa Filter Atas',
    role: 'Pre-filter mekanik pertama untuk menahan kotoran kasar dan melindungi lapisan bawah.',
    targetContaminants: 'Partikel besar & sedang',
    colorHex: '#E2E8F0',
    height: 0.16,
  },
  {
    order: 2,
    partId: 'layer-2-charcoal',
    name: 'Arang Aktif',
    role: 'Adsorpsi kimia & fisik berpori luas (500–3000 m²/g) untuk menghilangkan bau dan warna.',
    targetContaminants: 'Bau, klorin, organik, logam berat',
    colorHex: '#1F2937',
    height: 0.22,
  },
  {
    order: 3,
    partId: 'layer-3-sponge-mid',
    name: 'Busa Filter Tengah',
    role: 'Filter mekanik lanjutan penahan serbuk arang halus sebelum masuk lapisan mineral.',
    targetContaminants: 'Partikel lolos arang',
    colorHex: '#CBD5E1',
    height: 0.14,
  },
  {
    order: 4,
    partId: 'layer-4-gravel',
    name: 'Batu Kerikil',
    role: 'Menyaring sedimen menengah sekaligus mendistribusikan dan menstabilkan aliran air.',
    targetContaminants: 'Sedimen sedang',
    colorHex: '#78716C',
    height: 0.2,
  },
  {
    order: 5,
    partId: 'layer-5-sand',
    name: 'Pasir Putih (Silika)',
    role: 'Pori halus pasir menjebak lumpur, kekeruhan, dan partikel mikroskopis.',
    targetContaminants: 'Lumpur & partikel mikro',
    colorHex: '#E7D7B9',
    height: 0.2,
  },
  {
    order: 6,
    partId: 'layer-6-cotton',
    name: 'Kapas',
    role: 'Polishing akhir berkerapatan serat tinggi sebelum air keluar ke gelas bersih.',
    targetContaminants: 'Partikel paling halus',
    colorHex: '#F8FAFC',
    height: 0.16,
  },
]

export interface WiringPinConnection {
  espPin: string
  targetPin: string
  signalType: 'adc' | 'onewire' | 'digital_out' | 'digital_in' | 'power'
  label: string
}

export interface WiringNodeSpec {
  partId: string
  title: string
  side: 'left' | 'right'
  protocol: string
  powerNote: string
  connections: WiringPinConnection[]
}

export const WIRING_NODES: WiringNodeSpec[] = [
  {
    partId: 'tds-input',
    title: 'Sensor TDS / EC Input',
    side: 'left',
    protocol: 'ADC1_CH6 · 12-bit (0–4095)',
    powerNote: 'VCC (3.3V / 5V) & GND standar',
    connections: [
      { espPin: 'GPIO 34', targetPin: 'AO (Signal)', signalType: 'adc', label: 'Tegangan analog TDS air kotor' },
    ],
  },
  {
    partId: 'ds18b20-input',
    title: 'DS18B20 Suhu Input',
    side: 'left',
    protocol: '1-Wire Digital · 10-bit',
    powerNote: 'VCC & GND standar (data 1-Wire)',
    connections: [
      { espPin: 'GPIO 32', targetPin: 'DQ (Data)', signalType: 'onewire', label: 'Suhu air baku untuk kompensasi TDS' },
    ],
  },
  {
    partId: 'tds-output',
    title: 'Sensor TDS / EC Output',
    side: 'left',
    protocol: 'ADC1_CH7 · 12-bit (0–4095)',
    powerNote: 'VCC (3.3V / 5V) & GND standar',
    connections: [
      { espPin: 'GPIO 35', targetPin: 'AO (Signal)', signalType: 'adc', label: 'Tegangan analog TDS air bersih' },
    ],
  },
  {
    partId: 'ds18b20-output',
    title: 'DS18B20 Suhu Output',
    side: 'left',
    protocol: '1-Wire Digital · 10-bit',
    powerNote: 'VCC & GND standar (data 1-Wire)',
    connections: [
      { espPin: 'GPIO 33', targetPin: 'DQ (Data)', signalType: 'onewire', label: 'Suhu air hasil untuk kompensasi TDS' },
    ],
  },
  {
    partId: 'hcsr04',
    title: 'Ultrasonik HC-SR04',
    side: 'right',
    protocol: 'Digital Pulse (0.0343 cm/µs)',
    powerNote: 'VCC (5V standar modul) & GND',
    connections: [
      { espPin: 'GPIO 13', targetPin: 'TRIG', signalType: 'digital_out', label: 'Pulsa pemicu 10 µs' },
      { espPin: 'GPIO 12', targetPin: 'ECHO', signalType: 'digital_in', label: 'Pulsa pantulan jarak air' },
    ],
  },
  {
    partId: 'relay',
    title: 'Relay Module → DC Water Pump',
    side: 'right',
    protocol: 'Digital Out (Active HIGH)',
    powerNote: 'VCC/GND modul + kontak COM/NO daya pompa',
    connections: [
      { espPin: 'GPIO 25', targetPin: 'IN (Control)', signalType: 'digital_out', label: 'Kontrol saklar pompa (HIGH = ON)' },
    ],
  },
  {
    partId: 'buzzer',
    title: 'Buzzer Alarm Aktif',
    side: 'right',
    protocol: 'Digital Out',
    powerNote: 'VCC/Signal (+) & GND (-)',
    connections: [
      { espPin: 'GPIO 5', targetPin: 'I/O (+)', signalType: 'digital_out', label: 'Bunyi saat penuh / filter habis' },
    ],
  },
  {
    partId: 'led',
    title: 'LED Indikator Status',
    side: 'right',
    protocol: 'Digital Out',
    powerNote: 'Anoda GPIO 2 · Katoda GND',
    connections: [
      { espPin: 'GPIO 2', targetPin: 'Anoda (+)', signalType: 'digital_out', label: 'Menyala sinkron status pompa' },
    ],
  },
]

export const PINOUT_ROWS = [
  { partId: 'hcsr04', component: 'HC-SR04 Ultrasonic (TRIG / ECHO)', pin: 'GPIO 13 / GPIO 12', protocol: 'Digital Pulse', role: 'Deteksi level air tangki input' },
  { partId: 'relay', component: 'Relay Module (DC Water Pump)', pin: 'GPIO 25', protocol: 'Digital Out (HIGH)', role: 'Saklar otomatis pompa air' },
  { partId: 'buzzer', component: 'Buzzer Alarm', pin: 'GPIO 5', protocol: 'Digital Out', role: 'Notifikasi penuh / batas filter' },
  { partId: 'led', component: 'LED Indikator', pin: 'GPIO 2', protocol: 'Digital Out', role: 'Indikator status pompa aktif' },
  { partId: 'ds18b20-input', component: 'DS18B20 Suhu Input', pin: 'GPIO 32', protocol: '1-Wire (10-bit)', role: 'Kompensasi suhu TDS input' },
  { partId: 'tds-input', component: 'TDS / EC Meter Input', pin: 'GPIO 34', protocol: 'ADC1_CH6 (12-bit)', role: 'Ukur kualitas air kotor' },
  { partId: 'ds18b20-output', component: 'DS18B20 Suhu Output', pin: 'GPIO 33', protocol: '1-Wire (10-bit)', role: 'Kompensasi suhu TDS output' },
  { partId: 'tds-output', component: 'TDS / EC Meter Output', pin: 'GPIO 35', protocol: 'ADC1_CH7 (12-bit)', role: 'Verifikasi kualitas air bersih' },
]

export const ICSE_RESULTS: TestSampleResult[] = [
  {
    id: 'stage-1',
    label: 'Uji Awal (Filter Lama)',
    stage: 'Tahap I (Sebelum Redesain)',
    tdsIn: 480,
    tdsOut: 507,
    ecIn: 751,
    ecOut: 793,
    tempIn: 27.8,
    tempOut: 27.5,
    clarityBefore: 'Keruh',
    clarityAfter: 'Keruh',
    passed: false,
    note: 'Susunan awal gagal menurunkan TDS karena kapasitas adsorpsi arang kurang; memicu redesain menjadi 6 lapis.',
  },
  {
    id: 'sample-1',
    label: 'Sampel 1: Air Larutan Arang',
    stage: 'Tahap II (Filter 6 Lapis)',
    tdsIn: 547,
    tdsOut: 210,
    ecIn: 856,
    ecOut: 330,
    tempIn: 26.8,
    tempOut: 26.8,
    clarityBefore: 'Hitam Keruh',
    clarityAfter: 'Jernih',
    passed: true,
    note: 'Penurunan TDS 61.6% dan EC turun drastis dari 856 ke 330 µS/cm pada kontaminasi partikel berat.',
  },
  {
    id: 'sample-2',
    label: 'Sampel 2: Air Sungai Alami',
    stage: 'Tahap II (Filter 6 Lapis)',
    tdsIn: 397,
    tdsOut: 335,
    ecIn: 622,
    ecOut: 333,
    tempIn: 33.5,
    tempOut: 27.0,
    clarityBefore: 'Keruh',
    clarityAfter: 'Jernih',
    passed: true,
    note: 'Menyaring kontaminan organik dan mineral alami sungai hingga stabil pada rentang siap pakai (< 500 ppm).',
  },
  {
    id: 'sample-3',
    label: 'Sampel 3: Air Bata Merah + Panas',
    stage: 'Tahap II (Filter 6 Lapis)',
    tdsIn: 372,
    tdsOut: 199,
    ecIn: 582,
    ecOut: 300,
    tempIn: 33.0,
    tempOut: 29.2,
    clarityBefore: 'Merah Keruh',
    clarityAfter: 'Jernih',
    passed: true,
    note: 'Penurunan TDS 46.5% sekaligus memvalidasi pelacakan disipasi panas -3.8°C oleh DS18B20 ganda.',
  },
]

export const ICSE_PUBLICATION = {
  abstractId: 'ID 81',
  type: 'Conference Abstract · Book of Abstracts',
  conference: 'The 7th International Conference on Science and Engineering (ICSE 2025)',
  organizer: 'Fakultas Sains dan Teknologi, UIN Sunan Kalijaga Yogyakarta',
  date: '3 Desember 2025',
  title:
    'Analysis of Water Quality Differences via Water Filtration Method using TDS Meter and DS18B20 Temperature Sensor based on ESP32 IoT',
  authors: [
    'Arham Athillah¹',
    'Ahmad Zamroni Trikarta¹',
    'Bintang Wisnu Pradana¹',
    'Shofy Naila Az Zahra¹',
    'Hanif Ubaidur Rohman¹',
    'Rheznandya Wildhan¹',
    'Zahra Zakila Anindha Rahmanti¹',
    'Simeao Lourenco Correia da Silva²',
    'Muhammad Galih Wonoseto¹*',
  ],
  affiliations: [
    '¹ Program Studi Informatika, FST UIN Sunan Kalijaga Yogyakarta, Indonesia',
    '² University Technology Petronas, Seri Iskandar, Perak, Malaysia',
  ],
  correspondingAuthor: 'Muhammad Galih Wonoseto',
  keywords: ['Smart Water Filter', 'IoT', 'ESP32', 'TDS Meter', 'Water Quality Monitoring'],
}

export const TEAM_MEMBERS: TeamMember[] = [
  { name: 'Arham Athillah', nim: '23106050008', role: 'IoT & Software Developer' },
  { name: 'Ahmad Zamroni Trikarta', nim: '23106050017', role: 'IoT & Software Developer' },
  { name: 'Bintang Wisnu Pradana', nim: '23106050064', role: 'Hardware & Embedded System Engineer' },
  { name: 'Shofy Naila Az Zahra', nim: '23106050065', role: 'Project Manager' },
  { name: 'Hanif Ubaidur Rohman', nim: '23106050081', role: 'Designer' },
  { name: 'Rheznandya Wildhan', nim: '23106050089', role: 'Hardware & Embedded System Engineer' },
]

export const PRODUCT_PHOTOS: ProductPhoto[] = [
  {
    src: '/photos/expo-angle.jpg',
    title: 'Tampak Perspektif Expo UINIC 7.0',
    caption: 'Menara gelas input, tabung filtrasi 6 lapis, gelas output, dan rumah elektronik stik es krim.',
  },
  {
    src: '/photos/expo-wide.jpg',
    title: 'Alur Lengkap dengan Ember Baku',
    caption: 'Ember air kotor di sisi kanan terhubung lewat selang bening menuju puncak menara.',
  },
  {
    src: '/photos/prototype-dashboard.jpg',
    title: 'Integrasi Live Dashboard Python',
    caption: 'Prototipe terhubung secara real-time dengan antarmuka desktop CustomTkinter melalui MQTT.',
  },
  {
    src: '/photos/prototype-top.jpg',
    title: 'Tampak Atas Dek Elektronik',
    caption: 'Susunan ESP32, modul relay, pompa DC mini, dan tutup menara tempat dudukan HC-SR04.',
  },
]
