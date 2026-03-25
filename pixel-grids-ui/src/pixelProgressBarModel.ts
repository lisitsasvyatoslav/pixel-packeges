/**
 * Чистая логика пиксельной полосы прогресса (без React).
 * Используется PixelProgressBar и при необходимости тестами.
 */

/**
 * Сколько RAF-кадров держим один «кадр» глитча между рядами (больше — медленнее).
 * Паттерн не должен зависеть от displayValue — иначе он меняется каждый кадр анимации.
 */
export const LOADING_GLITCH_FRAME_STRIDE = 24

/** Средний уровень: 60% прозрачность от яркого = alpha 0.4 */
const TIER_MID_ALPHA = 0.4
/** Почти не видно на чёрном фоне */
const TIER_GHOST_ALPHA = 0.11

const DEFAULT_RGB = { r: 184, g: 233, b: 134 } as const

export function clamp01to100(v: number): number {
  if (!Number.isFinite(v)) return 0
  return Math.max(0, Math.min(100, v))
}

export type FillTiers = {
  bright: string
  mid: string
  ghost: string
}

function parseColorToRgb(color: string): { r: number; g: number; b: number } {
  const s = color.trim()
  if (s.startsWith('#')) {
    const hex = s.slice(1)
    if (hex.length === 3) {
      return {
        r: parseInt(hex[0]! + hex[0]!, 16),
        g: parseInt(hex[1]! + hex[1]!, 16),
        b: parseInt(hex[2]! + hex[2]!, 16),
      }
    }
    if (hex.length >= 6) {
      return {
        r: parseInt(hex.slice(0, 2), 16),
        g: parseInt(hex.slice(2, 4), 16),
        b: parseInt(hex.slice(4, 6), 16),
      }
    }
  }
  const m = s.match(
    /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)$/i
  )
  if (m) {
    return {
      r: Math.round(Number(m[1])),
      g: Math.round(Number(m[2])),
      b: Math.round(Number(m[3])),
    }
  }
  return { ...DEFAULT_RGB }
}

export function buildFillTiers(fillColor: string): FillTiers {
  const { r, g, b } = parseColorToRgb(fillColor)
  const clamp = (n: number) => Math.max(0, Math.min(255, n | 0))
  const R = clamp(r)
  const G = clamp(g)
  const B = clamp(b)
  const isHexInput = fillColor.trim().startsWith('#') && fillColor.trim().length <= 7
  return {
    bright: isHexInput ? fillColor.trim() : `rgb(${R},${G},${B})`,
    mid: `rgba(${R},${G},${B},${TIER_MID_ALPHA})`,
    ghost: `rgba(${R},${G},${B},${TIER_GHOST_ALPHA})`,
  }
}

/**
 * Детерминированный 0..1 с хорошим avalanche; разные `salt` дают независимые выборки.
 * Так яркий / mid / ghost не «тянутся» полосами по соседним ячейкам.
 */
function tierNoise01(r: number, c: number, q: number, salt: number): number {
  const qs = (q ^ salt) >>> 0
  let x =
    Math.imul(r ^ (qs & 0xffff), 0x9e3779b1) ^
    Math.imul(c ^ (qs >>> 16), 0x85ebca6b) ^
    Math.imul(qs, 0xc2b2ae35) ^
    Math.imul(salt >>> 0, 0x1b873593)
  x ^= x >>> 16
  x = Math.imul(x, 0x7feb352d)
  x ^= x >>> 15
  x = Math.imul(x, 0x846ca68b)
  x ^= x >>> 16
  return (x >>> 0) / 4294967296
}

/** Детерминированный 0..1 для сдвига ряда в loading; только фаза + сетка. */
function barGlitchRowShiftHash(r: number, glitchPhase: number, cols: number): number {
  const gp = glitchPhase >>> 0
  let h = (r * 17 + Math.imul(gp & 0xffff, 7919) + Math.imul(gp >>> 16, 5039) + cols * 31) | 0
  h = (h ^ (h >>> 8)) * 0x9e3779b1
  return (((h >>> 0) & 0xffff) / 65535)
}

/** Ширина зоны глитча у переднего края заливки (в «колонках» сетки). */
function tipGlitchBandCols(totalCols: number): number {
  return Math.max(2.5, Math.min(6, totalCols * 0.07 + 1.5))
}

/**
 * Три уровня яркости только у кончика активной полоски; слева — сплошной яркий цвет.
 * Справа от фронта — «почти не видно» (дорожка незаполненной части).
 */
function pickGlitchDotColor(
  r: number,
  c: number,
  edgeFloat: number,
  q: number,
  tiers: FillTiers,
  bandCols: number
): string {
  const cx = c + 0.5
  if (cx >= edgeFloat) {
    return tiers.ghost
  }

  const depth = edgeFloat - cx
  if (depth > bandCols) {
    return tiers.bright
  }

  const hGhost = tierNoise01(r, c, q, 0x51_9b_9e_2f)
  const hMid = tierNoise01(r, c, q, 0xb7_a5_3e_c1)
  /* Мало ghost; mid/bright чередуются по отдельному шуму — хаотичнее, без длинных полос */
  if (depth > bandCols * 0.45) {
    if (hGhost < 0.035) return tiers.ghost
    if (hMid < 0.4) return tiers.mid
    return tiers.bright
  }
  if (hGhost < 0.07) return tiers.ghost
  if (hMid < 0.52) return tiers.mid
  return tiers.bright
}

function rowStaggerAmplitude(cols: number): number {
  return Math.min(5, Math.max(1, cols * 0.05))
}

/** Без tier-глитча, статичное значение. */
function fillSimpleStatic(
  out: (string | null)[],
  safeRows: number,
  safeCols: number,
  filledCols: number,
  fillColor: string
): void {
  for (let r = 0; r < safeRows; r++) {
    for (let c = 0; c < safeCols; c++) {
      out[r * safeCols + c] = c < filledCols ? fillColor : null
    }
  }
}

/** Без tier-глитча, loading (неровный край по рядам). */
function fillSimpleLoading(
  out: (string | null)[],
  safeRows: number,
  safeCols: number,
  edgeFloat: number,
  fillColor: string,
  loadingGlitchFrame: number
): void {
  const glitchPhase = Math.floor(loadingGlitchFrame / LOADING_GLITCH_FRAME_STRIDE)
  const rowStaggerAmp = rowStaggerAmplitude(safeCols)

  for (let r = 0; r < safeRows; r++) {
    const rowShift =
      (barGlitchRowShiftHash(r, glitchPhase, safeCols) - 0.5) * 2 * rowStaggerAmp
    const edgeRow = edgeFloat + rowShift
    const filledCols = Math.min(safeCols, Math.max(0, Math.floor(edgeRow + 1e-9)))
    for (let c = 0; c < safeCols; c++) {
      out[r * safeCols + c] = c < filledCols ? fillColor : null
    }
  }
}

/** С tier-глитчем, статичное значение (не loading). */
function fillGlitchStatic(
  out: (string | null)[],
  safeRows: number,
  safeCols: number,
  edgeFloat: number,
  tiers: FillTiers,
  tipBand: number
): void {
  const qStatic =
    (Math.imul(Math.floor(edgeFloat * 100), 1_009) ^
      Math.imul(safeCols, 1_663) ^
      Math.imul(safeRows, 3_037)) >>>
    0
  for (let r = 0; r < safeRows; r++) {
    for (let c = 0; c < safeCols; c++) {
      const q = (qStatic + r * 4_091 + c * 1_021) >>> 0
      out[r * safeCols + c] = pickGlitchDotColor(r, c, edgeFloat, q, tiers, tipBand)
    }
  }
}

/** Loading + tier, полная заливка (один проход без loop, 100%). */
function fillGlitchFullBarEdge(
  out: (string | null)[],
  safeRows: number,
  safeCols: number,
  tiers: FillTiers,
  tipBand: number
): void {
  const qFull = (Math.imul(safeCols, 7919) ^ Math.imul(safeRows, 5039)) >>> 0
  for (let r = 0; r < safeRows; r++) {
    for (let c = 0; c < safeCols; c++) {
      const q = (qFull + r * 2_657 + c * 911) >>> 0
      out[r * safeCols + c] = pickGlitchDotColor(r, c, safeCols + 0.5, q, tiers, tipBand)
    }
  }
}

/** Loading + tier, анимация. */
function fillGlitchLoading(
  out: (string | null)[],
  safeRows: number,
  safeCols: number,
  edgeFloat: number,
  tiers: FillTiers,
  tipBand: number,
  loadingGlitchFrame: number
): void {
  const glitchPhase = Math.floor(loadingGlitchFrame / LOADING_GLITCH_FRAME_STRIDE)
  const qAnimBase =
    (Math.imul(glitchPhase, 1_103_515_245) ^
      Math.imul(loadingGlitchFrame >>> 2, 265_443_5761) ^
      Math.imul(safeCols, 159_733_4677)) >>>
    0

  const rowStaggerAmp = rowStaggerAmplitude(safeCols)

  for (let r = 0; r < safeRows; r++) {
    const rowShift =
      (barGlitchRowShiftHash(r, glitchPhase, safeCols) - 0.5) * 2 * rowStaggerAmp
    const edgeRow = edgeFloat + rowShift

    for (let c = 0; c < safeCols; c++) {
      const q = (qAnimBase + r * 5_027 + c * 1_729) >>> 0
      out[r * safeCols + c] = pickGlitchDotColor(r, c, edgeRow, q, tiers, tipBand)
    }
  }
}

export type ComputeProgressPixelInput = {
  displayValue: number
  safeRows: number
  safeCols: number
  fillColor: string
  tiers: FillTiers
  tipGlitchTiers: boolean
  loading: boolean
  loadingLoop: boolean
  loadingGlitchFrame: number
}

/** Пиксельные цвета строки за строкой: длина safeRows * safeCols. */
export function computeProgressPixelData(input: ComputeProgressPixelInput): (string | null)[] {
  const {
    displayValue,
    safeRows,
    safeCols,
    fillColor,
    tiers,
    tipGlitchTiers,
    loading,
    loadingLoop,
    loadingGlitchFrame,
  } = input

  const t = displayValue / 100
  const edgeFloat = t * safeCols
  const out: (string | null)[] = new Array(safeRows * safeCols)
  const tipBand = tipGlitchBandCols(safeCols)

  if (!tipGlitchTiers) {
    if (!loading) {
      const filledCols = Math.min(safeCols, Math.round(edgeFloat))
      fillSimpleStatic(out, safeRows, safeCols, filledCols, fillColor)
      return out
    }

    if (!loadingLoop && displayValue >= 100) {
      for (let i = 0; i < safeRows * safeCols; i++) {
        out[i] = fillColor
      }
      return out
    }

    fillSimpleLoading(out, safeRows, safeCols, edgeFloat, fillColor, loadingGlitchFrame)
    return out
  }

  if (!loading) {
    fillGlitchStatic(out, safeRows, safeCols, edgeFloat, tiers, tipBand)
    return out
  }

  if (!loadingLoop && displayValue >= 100) {
    fillGlitchFullBarEdge(out, safeRows, safeCols, tiers, tipBand)
    return out
  }

  fillGlitchLoading(out, safeRows, safeCols, edgeFloat, tiers, tipBand, loadingGlitchFrame)
  return out
}
