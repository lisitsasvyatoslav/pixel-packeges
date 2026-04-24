import { BG, PIXEL_OFF } from './constants'

/** Снимок сетки для экспорта (как у GridCanvas). */
export type PixelGridExportSnapshot = {
  cols: number
  rows: number
  cellSize: number
  pixelData: (string | null)[]
}

export function gridLayoutMetrics(cols: number, rows: number, cellSize: number) {
  const w = cols * cellSize
  const h = rows * cellSize
  const cellW = w / cols
  const cellH = h / rows
  const cellMin = Math.min(cellW, cellH)
  const gapPx = cellMin * 0.2
  const dotRx = Math.max(0.25, (cellW - gapPx) / 2)
  const dotRy = Math.max(0.25, (cellH - gapPx) / 2)
  return { w, h, cellW, cellH, dotRx, dotRy }
}

export function escSvgAttr(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

export function fmtPathNum(v: number): string {
  const t = Number(v.toFixed(3))
  const s = t.toString()
  return s.includes('.') ? s.replace(/\.?0+$/, '') : s
}

/** Замкнутый контур эллипса в начале координат — для `<use transform="translate(cx,cy)">`. */
export function ellipseGlyphPathD(rx: number, ry: number): string {
  return ellipsePathFragment(0, 0, rx, ry)
}

/** Замкнутый контур эллипса (два дуговых сегмента), для слияния в один path. */
function ellipsePathFragment(
  cx: number,
  cy: number,
  rx: number,
  ry: number
): string {
  const x0 = fmtPathNum(cx - rx)
  const x1 = fmtPathNum(cx + rx)
  const cyf = fmtPathNum(cy)
  const rxs = fmtPathNum(rx)
  const rys = fmtPathNum(ry)
  return `M${x0},${cyf}A${rxs},${rys} 0 1 0 ${x1},${cyf}A${rxs},${rys} 0 1 0 ${x0},${cyf}`
}

/** Только эллипсы (без фона и корня svg). */
export function buildGridEllipsesInner(s: PixelGridExportSnapshot): string {
  const { cols, rows, pixelData, cellSize } = s
  const { cellW, cellH, dotRx, dotRy } = gridLayoutMetrics(cols, rows, cellSize)
  const parts: string[] = []
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const c = pixelData[row * cols + col]
      const fill = escSvgAttr(c ?? PIXEL_OFF)
      const px = (col + 0.5) * cellW
      const py = (row + 0.5) * cellH
      parts.push(
        `<ellipse cx="${px}" cy="${py}" rx="${dotRx}" ry="${dotRy}" fill="${fill}"/>`
      )
    }
  }
  return parts.join('')
}

/**
 * Тот же вид, что у эллипсов, но по одному `<path>` на цвет — меньше узлов DOM и быстрее анимация.
 */
export function buildGridPathsInner(s: PixelGridExportSnapshot): string {
  const { cols, rows, pixelData, cellSize } = s
  const { cellW, cellH, dotRx, dotRy } = gridLayoutMetrics(cols, rows, cellSize)
  const byFill = new Map<string, string[]>()
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const c = pixelData[row * cols + col]
      const fill = escSvgAttr(c ?? PIXEL_OFF)
      const px = (col + 0.5) * cellW
      const py = (row + 0.5) * cellH
      const d = ellipsePathFragment(px, py, dotRx, dotRy)
      let arr = byFill.get(fill)
      if (!arr) {
        arr = []
        byFill.set(fill, arr)
      }
      arr.push(d)
    }
  }
  const keys = [...byFill.keys()].sort()
  const parts: string[] = []
  for (const fill of keys) {
    const ds = byFill.get(fill)!
    parts.push(`<path fill="${fill}" d="${ds.join('')}"/>`)
  }
  return parts.join('')
}

/**
 * Как buildGridPathsInner, но только для ячеек с линейными индексами `row * cols + col`.
 * Пустой список — пустая строка (для слоя только с «живыми» пикселями в анимации).
 */
export function buildGridPathsForIndices(
  s: PixelGridExportSnapshot,
  indices: Iterable<number>
): string {
  const byFill = new Map<string, string[]>()
  const { cols, rows, pixelData, cellSize } = s
  const { cellW, cellH, dotRx, dotRy } = gridLayoutMetrics(cols, rows, cellSize)
  const nCells = cols * rows
  for (const i of indices) {
    if (i < 0 || i >= nCells) continue
    const row = Math.floor(i / cols)
    const col = i % cols
    const c = pixelData[i]
    const fill = escSvgAttr(c ?? PIXEL_OFF)
    const px = (col + 0.5) * cellW
    const py = (row + 0.5) * cellH
    const d = ellipsePathFragment(px, py, dotRx, dotRy)
    let arr = byFill.get(fill)
    if (!arr) {
      arr = []
      byFill.set(fill, arr)
    }
    arr.push(d)
  }
  const keys = [...byFill.keys()].sort()
  const parts: string[] = []
  for (const fill of keys) {
    const ds = byFill.get(fill)!
    parts.push(`<path fill="${fill}" d="${ds.join('')}"/>`)
  }
  return parts.join('')
}

/** Полный SVG один кадр. */
export function buildGridPixelSvg(s: PixelGridExportSnapshot): string {
  const { w, h } = gridLayoutMetrics(s.cols, s.rows, s.cellSize)
  const inner = buildGridPathsInner(s)
  return `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="Pixel grid"><rect width="100%" height="100%" fill="${BG}"/>${inner}</svg>`
}

/** Растр 1:1 с логическим размером сетки (для GIF). */
export function drawGridSnapshotToCanvas(s: PixelGridExportSnapshot): HTMLCanvasElement {
  const { cols, rows, cellSize, pixelData } = s
  const { w, h, cellW, cellH, dotRx, dotRy } = gridLayoutMetrics(cols, rows, cellSize)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas
  ctx.fillStyle = BG
  ctx.fillRect(0, 0, w, h)
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const c = pixelData[row * cols + col]
      ctx.fillStyle = c ?? PIXEL_OFF
      const px = (col + 0.5) * cellW
      const py = (row + 0.5) * cellH
      ctx.beginPath()
      ctx.ellipse(px, py, dotRx, dotRy, 0, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  return canvas
}
