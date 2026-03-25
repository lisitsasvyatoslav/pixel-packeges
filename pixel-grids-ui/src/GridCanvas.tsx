import { useEffect, useRef } from 'react'
import { BG, PIXEL_OFF } from './constants'

export type GridCanvasProps = {
  cols: number
  rows: number
  cellSize: number
  /** Длина cols*rows; null = выкл, иначе цвет */
  pixelData: (string | null)[]
  ariaLabel?: string
  /**
   * Только для анимации: перерисовывать изменившиеся ячейки.
   * Требуется drawVersion — увеличивать каждый кадр при переиспользуемом буфере pixelData.
   */
  incremental?: boolean
  drawVersion?: number
}

function paintCell(
  ctx: CanvasRenderingContext2D,
  row: number,
  col: number,
  color: string | null,
  cellW: number,
  cellH: number,
  dotRx: number,
  dotRy: number
) {
  const px = (col + 0.5) * cellW
  const py = (row + 0.5) * cellH
  ctx.fillStyle = color ?? PIXEL_OFF
  ctx.beginPath()
  ctx.ellipse(px, py, dotRx, dotRy, 0, 0, Math.PI * 2)
  ctx.fill()
}

/** Инкремент: сначала ячейка заливается BG (сброс anti-alias от прошлого кадра), затем точка. */
function paintCellIncremental(
  ctx: CanvasRenderingContext2D,
  row: number,
  col: number,
  color: string | null,
  cellW: number,
  cellH: number,
  dotRx: number,
  dotRy: number
) {
  const x = col * cellW
  const y = row * cellH
  ctx.fillStyle = BG
  ctx.fillRect(x, y, cellW, cellH)
  const px = (col + 0.5) * cellW
  const py = (row + 0.5) * cellH
  ctx.fillStyle = color ?? PIXEL_OFF
  ctx.beginPath()
  ctx.ellipse(px, py, dotRx, dotRy, 0, 0, Math.PI * 2)
  ctx.fill()
}

function addCellAndNeighbors(
  dirty: Set<number>,
  idx: number,
  cols: number,
  rows: number
) {
  const c = idx % cols
  const r = (idx - c) / cols
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      const nr = r + dr
      const nc = c + dc
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
        dirty.add(nr * cols + nc)
      }
    }
  }
}

export function GridCanvas({
  cols,
  rows,
  cellSize,
  pixelData,
  ariaLabel,
  incremental = false,
  drawVersion = 0,
}: GridCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const prevColorsRef = useRef<(string | null)[] | null>(null)
  const layoutRef = useRef('')

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const w = cols * cellSize
    const h = rows * cellSize
    const dpr = Math.max(1, Math.floor(window.devicePixelRatio || 1))
    const layoutKey = `${cols},${rows},${cellSize},${dpr}`
    const layoutChanged = layoutRef.current !== layoutKey
    layoutRef.current = layoutKey

    const cellW = w / cols
    const cellH = h / rows
    const cellMin = Math.min(cellW, cellH)
    const gapRatio = 0.2
    const gapPx = cellMin * gapRatio
    const dotRx = Math.max(0.25, (cellW - gapPx) / 2)
    const dotRy = Math.max(0.25, (cellH - gapPx) / 2)

    const needFull =
      layoutChanged ||
      !incremental ||
      !prevColorsRef.current ||
      prevColorsRef.current.length !== pixelData.length

    if (needFull) {
      canvas.width = w * dpr
      canvas.height = h * dpr
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      ctx.fillStyle = BG
      ctx.fillRect(0, 0, w, h)

      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const idx = row * cols + col
          paintCell(ctx, row, col, pixelData[idx], cellW, cellH, dotRx, dotRy)
        }
      }
      const snap = prevColorsRef.current
      if (!snap || snap.length !== pixelData.length) {
        prevColorsRef.current = pixelData.slice()
      } else {
        for (let i = 0; i < pixelData.length; i++) snap[i] = pixelData[i]
      }
      return
    }

    const prev = prevColorsRef.current!
    const dirty = new Set<number>()
    for (let i = 0; i < pixelData.length; i++) {
      if (pixelData[i] !== prev[i]) {
        addCellAndNeighbors(dirty, i, cols, rows)
      }
    }
    for (const i of dirty) {
      const row = Math.floor(i / cols)
      const col = i % cols
      const val = pixelData[i] ?? null
      paintCellIncremental(ctx, row, col, val, cellW, cellH, dotRx, dotRy)
      prev[i] = val
    }
  }, [cols, rows, cellSize, pixelData, incremental, drawVersion])

  const w = cols * cellSize
  const h = rows * cellSize

  return (
    <canvas
      ref={canvasRef}
      width={w}
      height={h}
      style={{ display: 'block' }}
      aria-label={ariaLabel ?? `Сетка ${cols}×${rows}`}
      role="img"
    />
  )
}
