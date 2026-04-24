/**
 * Маска пикселей для подписи «NN%» по центру сетки прогресс-бара (без внешних шрифтов).
 * Индекс ячейки: row * cols + col.
 */

const GAP = 1

/** 5×7, символы '0'–'9' и '%' в ширине 5 колонок ('1' = пиксель). */
const GLYPH_5x7: Record<string, readonly string[]> = {
  '0': ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00010', '00100', '01000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '10000', '11110', '00001', '00001', '11110'],
  '6': ['01110', '10001', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00010', '00100', '00100', '00100'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '10001', '01110'],
  '%': ['11000', '11001', '00010', '00100', '01000', '10011', '00011'],
}

const GH = 7
const GW = 5

function stampGlyph(
  mask: Uint8Array,
  rows: number,
  cols: number,
  glyph: readonly string[],
  originR: number,
  originC: number
): void {
  for (let dy = 0; dy < GH; dy++) {
    const row = glyph[dy]!
    for (let dx = 0; dx < GW; dx++) {
      if (row[dx] !== '1') continue
      const r = originR + dy
      const c = originC + dx
      if (r < 0 || r >= rows || c < 0 || c >= cols) continue
      mask[r * cols + c] = 1
    }
  }
}

function labelWidthCells(label: string): number {
  let w = 0
  for (let i = 0; i < label.length; i++) {
    if (i > 0) w += GAP
    w += GW
  }
  return w
}

/**
 * Маска 0/1: где 1 — пиксель подписи «NN%» (поверх полосы).
 */
export function buildPercentLabelMask(
  rows: number,
  cols: number,
  percentRounded: number
): Uint8Array {
  const mask = new Uint8Array(rows * cols)
  if (rows < GH || cols < 8) return mask

  const n = Math.max(0, Math.min(100, Math.round(percentRounded)))
  let useLabel = `${n}%`
  if (labelWidthCells(useLabel) > cols - 2) {
    useLabel = `${n}`
    if (labelWidthCells(useLabel) > cols - 2) return mask
  }
  const wCells = labelWidthCells(useLabel)
  const c0 = Math.max(0, Math.floor((cols - wCells) / 2))
  const r0 = Math.max(0, Math.floor((rows - GH) / 2))

  let cx = c0
  for (let i = 0; i < useLabel.length; i++) {
    const ch = useLabel[i]!
    const g = GLYPH_5x7[ch]
    if (g) {
      stampGlyph(mask, rows, cols, g, r0, cx)
    }
    cx += GW + (i < useLabel.length - 1 ? GAP : 0)
  }

  return mask
}
