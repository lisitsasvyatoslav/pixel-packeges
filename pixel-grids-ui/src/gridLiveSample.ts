import type { PixelGridExportSnapshot } from './gridExportCore'

function raf2(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => resolve())
    })
  })
}

function pickEvenly<T>(arr: T[], n: number): T[] {
  if (n <= 0) return []
  if (arr.length === 0) return []
  if (n >= arr.length) return arr.slice()
  if (n === 1) return [arr[0]!]
  const out: T[] = []
  for (let i = 0; i < n; i++) {
    const idx = Math.round((i * (arr.length - 1)) / (n - 1))
    out.push(arr[idx]!)
  }
  return out
}

export type SampleGridsAnimationResult = {
  frames: PixelGridExportSnapshot[]
  /** Задержка кадра для GIF/SVG (по `gifFps` в настройках). */
  delayMs: number
}

/**
 * Снимает кадры живой анимации (React + rAF в сценарии сетки).
 * Раньше ждали `1000/fps` между кадрами — десятки секунд; теперь снимаем по двойному rAF
 * (после коммита React) и прореживаем до целевого fps.
 */
export async function sampleGridsAnimationFrames(
  getSnapshot: () => PixelGridExportSnapshot | null,
  options: { fps: number; maxFrames: number; maxDurationMs: number }
): Promise<SampleGridsAnimationResult> {
  const fps = Math.max(1, Math.min(60, options.fps))
  const maxFrames = Math.min(240, Math.max(2, options.maxFrames))
  /** Не крутим цикл до 10–15 с: снимаем быстро по rAF, ограничивая время и число сырых кадров. */
  const captureCapMs = Math.min(6000, Math.max(500, options.maxDurationMs))
  const maxRawFrames = Math.min(900, maxFrames * 6)
  const delayMs = Math.min(2000, Math.max(16, Math.round(1000 / fps)))

  const raw: PixelGridExportSnapshot[] = []
  const t0 = performance.now()

  while (
    performance.now() - t0 < captureCapMs &&
    raw.length < maxRawFrames
  ) {
    const s = getSnapshot()
    if (s && s.pixelData.length === s.cols * s.rows) {
      raw.push({
        cols: s.cols,
        rows: s.rows,
        cellSize: s.cellSize,
        pixelData: s.pixelData.slice(),
      })
    }
    await raf2()
  }

  if (raw.length < 2) {
    return { frames: [], delayMs }
  }

  /** Все сырые кадры по времени; ограничиваем только maxFrames (без «fps * elapsed» — оно резало лишние кадры). */
  const targetCount = Math.min(maxFrames, raw.length)
  const frames = pickEvenly(raw, Math.max(2, targetCount))

  return { frames, delayMs }
}
