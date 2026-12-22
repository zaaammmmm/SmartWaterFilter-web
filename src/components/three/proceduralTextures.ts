import * as THREE from 'three'

function seededRandom(seed: number) {
  let s = seed % 2147483647
  if (s <= 0) s += 2147483646
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

function makeCanvas(w: number, h: number) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!
  return { canvas, ctx }
}

function createWoodTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(256, 256)
  const rand = seededRandom(42)

  ctx.fillStyle = '#DFBA86'
  ctx.fillRect(0, 0, 256, 256)

  for (let y = 0; y < 256; y += 2) {
    const shade = Math.floor((rand() - 0.5) * 18)
    const r = Math.min(255, Math.max(0, 223 + shade))
    const g = Math.min(255, Math.max(0, 184 + shade))
    const b = Math.min(255, Math.max(0, 130 + shade))
    ctx.fillStyle = `rgb(${r},${g},${b})`
    ctx.fillRect(0, y, 256, 2)
  }

  // Fine longitudinal wood fibers
  for (let i = 0; i < 160; i++) {
    const y = rand() * 256
    const len = 40 + rand() * 180
    const x = rand() * 256
    ctx.strokeStyle = rand() > 0.5 ? 'rgba(130, 88, 42, 0.14)' : 'rgba(255, 244, 225, 0.15)'
    ctx.lineWidth = 0.8 + rand() * 1.1
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.bezierCurveTo(x + len * 0.3, y + (rand() - 0.5) * 4, x + len * 0.7, y + (rand() - 0.5) * 4, x + len, y)
    ctx.stroke()
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createGranularTexture(
  baseRgb: [number, number, number],
  speckColors: string[],
  density: number,
  maxRadius: number,
  seed: number,
  isColor = true,
): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(256, 256)
  const rand = seededRandom(seed)

  ctx.fillStyle = `rgb(${baseRgb[0]},${baseRgb[1]},${baseRgb[2]})`
  ctx.fillRect(0, 0, 256, 256)

  for (let i = 0; i < density; i++) {
    const x = rand() * 256
    const y = rand() * 256
    const r = 0.7 + rand() * maxRadius
    ctx.fillStyle = speckColors[Math.floor(rand() * speckColors.length)]
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createBaseboardTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(256, 256)
  const rand = seededRandom(99)

  ctx.fillStyle = '#181D23'
  ctx.fillRect(0, 0, 256, 256)

  for (let i = 0; i < 600; i++) {
    const x = rand() * 256
    const y = rand() * 256
    const w = 1 + rand() * 3
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.18)'
    ctx.fillRect(x, y, w, 1)
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(3, 2)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createPcbTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(256, 160)
  ctx.fillStyle = '#121922'
  ctx.fillRect(0, 0, 256, 160)

  // Subtle gold/copper solder traces
  ctx.strokeStyle = 'rgba(42, 62, 82, 0.75)'
  ctx.lineWidth = 2
  for (let i = 0; i < 12; i++) {
    const x = 22 + i * 18
    ctx.beginPath()
    ctx.moveTo(x, 12)
    ctx.lineTo(x, 34)
    ctx.lineTo(x + 8, 42)
    ctx.lineTo(x + 8, 118)
    ctx.lineTo(x, 126)
    ctx.lineTo(x, 148)
    ctx.stroke()
  }

  // Silkscreen border & pin pad dots
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.45)'
  ctx.lineWidth = 1.5
  ctx.strokeRect(6, 6, 244, 148)

  ctx.fillStyle = '#D4AF37'
  for (let i = 0; i < 15; i++) {
    const x = 18 + i * 15.5
    ctx.beginPath()
    ctx.arc(x, 14, 2.5, 0, Math.PI * 2)
    ctx.arc(x, 146, 2.5, 0, Math.PI * 2)
    ctx.fill()
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export interface StudioTextures {
  wood: THREE.CanvasTexture
  baseboard: THREE.CanvasTexture
  pcb: THREE.CanvasTexture
  foam: THREE.CanvasTexture
  charcoal: THREE.CanvasTexture
  gravel: THREE.CanvasTexture
  sand: THREE.CanvasTexture
  cotton: THREE.CanvasTexture
  bumpFine: THREE.CanvasTexture
  dispose: () => void
}

export function createStudioTextures(): StudioTextures {
  const wood = createWoodTexture()
  const baseboard = createBaseboardTexture()
  const pcb = createPcbTexture()
  const foam = createGranularTexture(
    [226, 232, 240],
    ['rgba(148,163,184,0.55)', 'rgba(100,116,139,0.4)', 'rgba(255,255,255,0.6)'],
    1600,
    2.4,
    101,
  )
  const charcoal = createGranularTexture(
    [28, 32, 38],
    ['rgba(12,14,18,0.85)', 'rgba(65,72,82,0.55)', 'rgba(95,105,115,0.3)'],
    1400,
    3.5,
    202,
  )
  const gravel = createGranularTexture(
    [118, 112, 104],
    ['#57534E', '#A8A29E', '#D6D3D1', '#44403C', '#78716C'],
    850,
    5.2,
    303,
  )
  const sand = createGranularTexture(
    [228, 214, 185],
    ['rgba(180,158,120,0.45)', 'rgba(248,242,226,0.55)', 'rgba(140,122,92,0.3)'],
    2600,
    1.5,
    404,
  )
  const cotton = createGranularTexture(
    [244, 247, 250],
    ['rgba(218,226,235,0.5)', 'rgba(255,255,255,0.8)'],
    1200,
    2.2,
    505,
  )
  const bumpFine = createGranularTexture(
    [128, 128, 128],
    ['rgba(40,40,40,0.5)', 'rgba(220,220,220,0.5)'],
    2200,
    2.6,
    606,
    false,
  )

  return {
    wood,
    baseboard,
    pcb,
    foam,
    charcoal,
    gravel,
    sand,
    cotton,
    bumpFine,
    dispose: () => {
      wood.dispose()
      baseboard.dispose()
      pcb.dispose()
      foam.dispose()
      charcoal.dispose()
      gravel.dispose()
      sand.dispose()
      cotton.dispose()
      bumpFine.dispose()
    },
  }
}
