/**
 * Чистая логика пиксельной полосы прогресса (без React).
 * Используется PixelProgressBar и при необходимости тестами.
 */

import { buildPercentLabelMask } from './progressPercentLabelMask'

/** Цвет цифр поверх светлой заливки */
const PERCENT_LABEL_ON_FILL = '#000000'
/** Цвет цифр на тёмной незаполненной полосе */
const PERCENT_LABEL_ON_TRACK = '#ffffff'

/**
 * Сколько RAF-кадров на одну смену фазы глитча (больше — медленнее).
 * Паттерн не должен зависеть от displayValue — иначе он меняется каждый кадр анимации.
 */
export const DEFAULT_LOADING_GLITCH_FRAME_STRIDE = 48

/** @deprecated используйте `DEFAULT_LOADING_GLITCH_FRAME_STRIDE` */
export const LOADING_GLITCH_FRAME_STRIDE = DEFAULT_LOADING_GLITCH_FRAME_STRIDE

export function clampLoadingGlitchFrameStride(raw: number | undefined): number {
  if (raw === undefined || !Number.isFinite(raw)) {
    return DEFAULT_LOADING_GLITCH_FRAME_STRIDE
  }
  return Math.max(1, Math.min(240, Math.round(raw)))
}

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
 * Детерминированный 0..1 от индекса горизонтальной полосы (0…2) и фазы —
 * все ряды полосы в зоне глитча выбирают один уровень (bright/mid/ghost).
 */
function tierNoise01GroupSync(tierBand: number, q: number, salt: number): number {
  const b = tierBand >>> 0
  const qs = (q ^ salt) >>> 0
  let x =
    Math.imul(b ^ (qs & 0xffff), 0x9e3779b1) ^
    Math.imul((qs >>> 16) ^ Math.imul(b, 0x2d7b), 0x85ebca6b) ^
    Math.imul(qs, 0xc2b2ae35) ^
    Math.imul(salt >>> 0, 0x1b873593)
  x ^= x >>> 16
  x = Math.imul(x, 0x7feb352d)
  x ^= x >>> 15
  x = Math.imul(x, 0x846ca68b)
  x ^= x >>> 16
  return (x >>> 0) / 4294967296
}

/** Сколько горизонтальных полос для «ступенчатого» глитча (не больше числа рядов). */
const GLITCH_EDGE_ROW_BANDS_MAX = 3

function glitchRowBandCount(safeRows: number): number {
  return Math.min(GLITCH_EDGE_ROW_BANDS_MAX, Math.max(1, safeRows))
}

/** Полоса 0..bandCount-1: ряды внутри полосы делят один сдвиг края. */
function glitchBandIndexForRow(r: number, safeRows: number): number {
  const numBands = glitchRowBandCount(safeRows)
  if (numBands === 1) return 0
  const rowsPerBand = Math.ceil(safeRows / numBands)
  return Math.min(numBands - 1, Math.floor(r / rowsPerBand))
}

/** Детерминированный 0..1 для сдвига полосы в loading; только фаза + сетка. */
function barGlitchBandShiftHash(band: number, glitchPhase: number, cols: number): number {
  const gp = glitchPhase >>> 0
  let h =
    (band * 131 + Math.imul(gp & 0xffff, 7919) + Math.imul(gp >>> 16, 5039) + cols * 31) | 0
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
  c: number,
  edgeFloat: number,
  /** Полоса 0… — общая с неровным краем; мерцание яркости синхронно внутри полосы. */
  tierSyncBand: number,
  /** Фаза шума, общая для всех рядов этой полосы. */
  qGroup: number,
  tiers: FillTiers,
  bandCols: number,
  /** Как у PixelInvaders: выкл. ячейки → `null` → `PIXEL_OFF` в GridCanvas. */
  neutralOffPixels: boolean
): string | null {
  const cx = c + 0.5
  if (cx >= edgeFloat) {
    return neutralOffPixels ? null : tiers.ghost
  }

  const depth = edgeFloat - cx
  if (depth > bandCols) {
    return tiers.bright
  }

  const hGhost = tierNoise01GroupSync(tierSyncBand, qGroup, 0x51_9b_9e_2f)
  const hMid = tierNoise01GroupSync(tierSyncBand, qGroup, 0xb7_a5_3e_c1)
  /* Мало ghost; mid/bright синхронно по горизонтальной группе рядов. */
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

/** Сдвиг края в колонках, один на полосу из нескольких рядов (макс. 3 полосы). */
function bandEdgeShiftsPx(
  safeRows: number,
  glitchPhase: number,
  safeCols: number,
  rowStaggerAmp: number
): number[] {
  const n = glitchRowBandCount(safeRows)
  const shifts: number[] = new Array(n)
  for (let b = 0; b < n; b++) {
    shifts[b] = (barGlitchBandShiftHash(b, glitchPhase, safeCols) - 0.5) * 2 * rowStaggerAmp
  }
  return shifts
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

const snakeOrderCache = new Map<string, readonly number[]>()

/** Кольца по 2 ячейки к центру: змейка по периметру (верх справа→налево, вниз, вправо, вверх). */
export function buildSpiralSnakeFillOrder(rows: number, cols: number): number[] {
  const order: number[] = []
  const seen = new Set<number>()
  const pushIdx = (r: number, c: number) => {
    if (r < 0 || r >= rows || c < 0 || c >= cols) return
    const i = r * cols + c
    if (seen.has(i)) return
    seen.add(i)
    order.push(i)
  }
  const band = 2
  let top = 0,
    bottom = rows - 1,
    left = 0,
    right = cols - 1

  while (top <= bottom && left <= right) {
    const top1 = Math.min(top + band - 1, bottom)
    for (let c = right; c >= left; c--) {
      for (let r = top; r <= top1; r++) {
        pushIdx(r, c)
      }
    }
    top += band
    if (top > bottom) break

    const left1 = Math.min(left + band - 1, right)
    for (let r = top; r <= bottom; r++) {
      for (let c = left; c <= left1; c++) {
        pushIdx(r, c)
      }
    }
    left += band
    if (left > right) break

    const bot0 = Math.max(top, bottom - (band - 1))
    for (let c = left; c <= right; c++) {
      for (let r = bottom; r >= bot0; r--) {
        pushIdx(r, c)
      }
    }
    bottom -= band
    if (top > bottom) break

    const right0 = Math.max(left, right - (band - 1))
    for (let r = bottom; r >= top; r--) {
      for (let c = right; c >= right0; c--) {
        pushIdx(r, c)
      }
    }
    right -= band
  }

  return order
}

function spiralOrderCached(rows: number, cols: number): readonly number[] {
  const key = `${rows}x${cols}`
  let o = snakeOrderCache.get(key)
  if (!o) {
    o = Object.freeze(buildSpiralSnakeFillOrder(rows, cols))
    snakeOrderCache.set(key, o)
  }
  return o
}

/** Загрузка «змейкой»: заливка по порядку спирали, 0–100% — доля пройденного пути. */
function fillSnakeLoading(
  out: (string | null)[],
  safeRows: number,
  safeCols: number,
  displayValue: number,
  fillColor: string,
  neutralOffPixels: boolean
): void {
  const order = spiralOrderCached(safeRows, safeCols)
  const total = order.length
  const empty = neutralOffPixels ? null : buildFillTiers(fillColor).ghost
  if (total === 0) {
    for (let i = 0; i < safeRows * safeCols; i++) {
      out[i] = empty
    }
    return
  }
  const nFill = Math.min(total, Math.floor((displayValue / 100) * total + 1e-9))
  for (let i = 0; i < safeRows * safeCols; i++) {
    out[i] = empty
  }
  for (let k = 0; k < nFill; k++) {
    out[order[k]!] = fillColor
  }
}

/**
 * Хвост «полосочки» у правого края заливки (от фронта вглубь): полоса, зазор, … как на референсе.
 * Суммарная ширина хвоста в колонках.
 */
const LOADING_STRIPE_TAIL_SEGMENTS: readonly { kind: 'stripe' | 'gap'; w: number }[] = [
  { kind: 'stripe', w: 1 },
  { kind: 'gap', w: 1 },
  { kind: 'stripe', w: 1 },
  { kind: 'gap', w: 1 },
  { kind: 'stripe', w: 2 },
  { kind: 'gap', w: 2 },
]

function stripeTailKindAtDistFromFront(distFromRight: number): 'stripe' | 'gap' | null {
  if (distFromRight < 0) return null
  let p = 0
  for (const seg of LOADING_STRIPE_TAIL_SEGMENTS) {
    if (distFromRight < p + seg.w) return seg.kind
    p += seg.w
  }
  return null
}

/**
 * Loading с подписью «NN%» по центру: заливка слева направо; на маске текста —
 * чёрный поверх fill, белый на треке.
 */
function fillPercentLabelLoading(
  out: (string | null)[],
  safeRows: number,
  safeCols: number,
  edgeFloat: number,
  displayValue: number,
  fillColor: string,
  neutralOffPixels: boolean,
  tiers: FillTiers
): void {
  const mask = buildPercentLabelMask(safeRows, safeCols, displayValue)
  const track = neutralOffPixels ? null : tiers.ghost

  for (let r = 0; r < safeRows; r++) {
    for (let c = 0; c < safeCols; c++) {
      const i = r * safeCols + c
      const filled = c + 0.5 < edgeFloat
      if (mask[i]) {
        out[i] = filled ? PERCENT_LABEL_ON_FILL : PERCENT_LABEL_ON_TRACK
        continue
      }
      out[i] = filled ? fillColor : track
    }
  }
}

/**
 * Loading «полосочки»: отдельный сценарий — ровный горизонтальный край, без tier-глитча
 * и без «ломаной» кромки по рядам (не использует loadingGlitchFrame).
 */
function fillStripesLoading(
  out: (string | null)[],
  safeRows: number,
  safeCols: number,
  edgeFloat: number,
  fillColor: string,
  neutralOffPixels: boolean,
  tiers: FillTiers
): void {
  const filledCols = Math.min(safeCols, Math.max(0, Math.floor(edgeFloat + 1e-9)))
  const barComplete = filledCols >= safeCols
  const off = neutralOffPixels ? null : tiers.ghost

  for (let r = 0; r < safeRows; r++) {
    for (let c = 0; c < safeCols; c++) {
      if (c >= filledCols) {
        out[r * safeCols + c] = off
        continue
      }

      if (barComplete) {
        out[r * safeCols + c] = fillColor
        continue
      }

      const d = filledCols - 1 - c
      const tail = stripeTailKindAtDistFromFront(d)

      if (tail === 'gap') {
        out[r * safeCols + c] = off
        continue
      }

      out[r * safeCols + c] = fillColor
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
  loadingGlitchFrame: number,
  glitchFrameStride: number
): void {
  const glitchPhase = Math.floor(loadingGlitchFrame / glitchFrameStride)
  const rowStaggerAmp = rowStaggerAmplitude(safeCols)
  const bandShifts = bandEdgeShiftsPx(safeRows, glitchPhase, safeCols, rowStaggerAmp)

  for (let r = 0; r < safeRows; r++) {
    const rowShift = bandShifts[glitchBandIndexForRow(r, safeRows)]!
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
  tipBand: number,
  neutralOffPixels: boolean
): void {
  const qStatic =
    (Math.imul(Math.floor(edgeFloat * 100), 1_009) ^
      Math.imul(safeCols, 1_663) ^
      Math.imul(safeRows, 3_037)) >>>
    0
  for (let r = 0; r < safeRows; r++) {
    const tierBand = glitchBandIndexForRow(r, safeRows)
    const qGroup = (qStatic + tierBand * 4_091) >>> 0
    for (let c = 0; c < safeCols; c++) {
      out[r * safeCols + c] = pickGlitchDotColor(
        c,
        edgeFloat,
        tierBand,
        qGroup,
        tiers,
        tipBand,
        neutralOffPixels
      )
    }
  }
}

/** Loading + tier, полная заливка (один проход без loop, 100%). */
function fillGlitchFullBarEdge(
  out: (string | null)[],
  safeRows: number,
  safeCols: number,
  tiers: FillTiers,
  tipBand: number,
  neutralOffPixels: boolean
): void {
  const qFull = (Math.imul(safeCols, 7919) ^ Math.imul(safeRows, 5039)) >>> 0
  for (let r = 0; r < safeRows; r++) {
    const tierBand = glitchBandIndexForRow(r, safeRows)
    const qGroup = (qFull + tierBand * 2_657) >>> 0
    for (let c = 0; c < safeCols; c++) {
      out[r * safeCols + c] = pickGlitchDotColor(
        c,
        safeCols + 0.5,
        tierBand,
        qGroup,
        tiers,
        tipBand,
        neutralOffPixels
      )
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
  loadingGlitchFrame: number,
  glitchFrameStride: number,
  neutralOffPixels: boolean
): void {
  const glitchPhase = Math.floor(loadingGlitchFrame / glitchFrameStride)
  const qAnimBase =
    (Math.imul(glitchPhase, 1_103_515_245) ^
      Math.imul(loadingGlitchFrame >>> 2, 265_443_5761) ^
      Math.imul(safeCols, 159_733_4677)) >>>
    0

  const rowStaggerAmp = rowStaggerAmplitude(safeCols)
  const bandShifts = bandEdgeShiftsPx(safeRows, glitchPhase, safeCols, rowStaggerAmp)

  for (let r = 0; r < safeRows; r++) {
    const tierBand = glitchBandIndexForRow(r, safeRows)
    const rowShift = bandShifts[tierBand]!
    const edgeRow = edgeFloat + rowShift
    const qGroup = (qAnimBase + tierBand * 5_027) >>> 0

    for (let c = 0; c < safeCols; c++) {
      out[r * safeCols + c] = pickGlitchDotColor(
        c,
        edgeRow,
        tierBand,
        qGroup,
        tiers,
        tipBand,
        neutralOffPixels
      )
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
  /** Сколько RAF-кадров на шаг фазы глитча при loading (больше — медленнее). */
  loadingGlitchFrameStride?: number
  /**
   * Незаполненная часть — `null` (цвет `PIXEL_OFF` как у инвейдеров), без зелёного ghost.
   * @default false
   */
  neutralOffPixels?: boolean
  /**
   * При `loading`: заливка по спирали с периметра к центру (против часовой стрелки на экране),
   * полосы кольца по 2 ячейки; иначе — горизонтальная полоска с глитчем.
   * @default false
   */
  loadingSnake?: boolean
  /**
   * При `loading`: отдельный режим — ровная заливка слева направо + «полосочки» у правого края.
   * Не смешивается с tier-глитчем и не использует `loadingGlitchFrame` / сдвиг края по рядам.
   * Игнорируется, если задан `loadingSnake`.
   * @default false
   */
  loadingStripes?: boolean
  /**
   * При `loading`: горизонтальная заливка + по центру «NN%»; цифры чёрные на залитой части,
   * белые на незалитой. Игнорируется при `loadingSnake` / `loadingStripes`.
   * @default false
   */
  loadingPercentLabel?: boolean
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
    loadingGlitchFrameStride: rawGlitchStride,
    neutralOffPixels = false,
    loadingSnake = false,
    loadingStripes = false,
    loadingPercentLabel = false,
  } = input

  const glitchFrameStride = clampLoadingGlitchFrameStride(rawGlitchStride)

  const t = displayValue / 100
  const edgeFloat = t * safeCols
  const out: (string | null)[] = new Array(safeRows * safeCols)
  const tipBand = tipGlitchBandCols(safeCols)

  if (loading && loadingSnake) {
    if (!loadingLoop && displayValue >= 100) {
      for (let i = 0; i < safeRows * safeCols; i++) {
        out[i] = fillColor
      }
      return out
    }
    fillSnakeLoading(out, safeRows, safeCols, displayValue, fillColor, neutralOffPixels)
    return out
  }

  if (loading && loadingStripes) {
    if (!loadingLoop && displayValue >= 100) {
      for (let i = 0; i < safeRows * safeCols; i++) {
        out[i] = fillColor
      }
      return out
    }
    fillStripesLoading(out, safeRows, safeCols, edgeFloat, fillColor, neutralOffPixels, tiers)
    return out
  }

  if (loading && loadingPercentLabel) {
    if (!loadingLoop && displayValue >= 100) {
      fillPercentLabelLoading(
        out,
        safeRows,
        safeCols,
        safeCols + 0.5,
        displayValue,
        fillColor,
        neutralOffPixels,
        tiers
      )
      return out
    }
    fillPercentLabelLoading(
      out,
      safeRows,
      safeCols,
      edgeFloat,
      displayValue,
      fillColor,
      neutralOffPixels,
      tiers
    )
    return out
  }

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

    fillSimpleLoading(
      out,
      safeRows,
      safeCols,
      edgeFloat,
      fillColor,
      loadingGlitchFrame,
      glitchFrameStride
    )
    return out
  }

  if (!loading) {
    fillGlitchStatic(
      out,
      safeRows,
      safeCols,
      edgeFloat,
      tiers,
      tipBand,
      neutralOffPixels
    )
    return out
  }

  if (!loadingLoop && displayValue >= 100) {
    fillGlitchFullBarEdge(
      out,
      safeRows,
      safeCols,
      tiers,
      tipBand,
      neutralOffPixels
    )
    return out
  }

  fillGlitchLoading(
    out,
    safeRows,
    safeCols,
    edgeFloat,
    tiers,
    tipBand,
    loadingGlitchFrame,
    glitchFrameStride,
    neutralOffPixels
  )
  return out
}
