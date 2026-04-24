import { loadVideoPixelFrames } from './videoPixel/videoPixelFrames'
import type { VideoPixelLimits } from './videoPixel/videoPixelFrames'
import type { ImageFrameOptions } from './imageFrame'
import type { Frame, ImageFit } from './types'
import { clamp01 } from './utils'

/**
 * Внутренний растр для видео→пиксели: умеренный размер — меньше пикселей в getImageData,
 * без изменения числа кадров и gifFps превью.
 */
const VIDEO_SAMPLE_MAX_SIDE = 2048
/** «Пикселей на логическую ячейку» в scratch-canvas; 4 вместо 6 — быстрее при тех же rows/cols. */
const VIDEO_SAMPLE_GRID_OS = 4
const VIDEO_SAMPLE_MIN_SIDE = 160

let videoPixelFrameScratch: {
  canvas: HTMLCanvasElement
  w: number
  h: number
} | null = null

/**
 * Семпл RGBA → яркость ячеек без adaptiveThr / monoCenter (отдельно от картинок и GIF).
 * Прозрачность композитится на белый: a·lum + (1−a)·1.
 */
function sampleImageDataToVideoFrame(
  img: Uint8ClampedArray,
  W: number,
  H: number,
  rows: number,
  cols: number,
  samplesPerCell: number,
  invert: boolean
): Frame {
  const stripCols = cols
  const intensity = new Uint8ClampedArray(rows * stripCols)
  const cellW = W / cols
  const cellH = H / rows
  const n = Math.max(2, Math.min(10, Math.floor(samplesPerCell)))
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      let sum = 0
      for (let sy = 0; sy < n; sy++) {
        for (let sx = 0; sx < n; sx++) {
          const px = (x + (sx + 0.5) / n) * cellW
          const py = (y + (sy + 0.5) / n) * cellH
          const ix = Math.min(W - 1, Math.max(0, Math.floor(px)))
          const iy = Math.min(H - 1, Math.max(0, Math.floor(py)))
          const i = (iy * W + ix) * 4
          const r = img[i]! / 255
          const g = img[i + 1]! / 255
          const b = img[i + 2]! / 255
          const a = img[i + 3]! / 255
          const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b
          sum += a * lum + (1 - a) * 1
        }
      }
      let v = sum / (n * n)
      if (invert) v = 1 - v
      v = clamp01(v)
      v = Math.pow(v, 0.9)
      intensity[y * stripCols + x] = Math.round(v * 255)
    }
  }
  return { rows, cols, stripCols, intensity }
}

/**
 * Кадр из CanvasImageSource (decode-canvas или ImageBitmap) → матрица, contain/cover/stretch, фон белый.
 */
function videoImageSourceToPixelFrame(
  source: CanvasImageSource,
  iw: number,
  ih: number,
  rows: number,
  cols: number,
  fit: ImageFit,
  samplesPerCell: number,
  invert: boolean
): Frame {
  const stripCols = cols
  const empty: Frame = {
    rows,
    cols,
    stripCols,
    intensity: new Uint8ClampedArray(rows * stripCols),
  }
  if (typeof document === 'undefined') return empty

  const W = Math.min(
    VIDEO_SAMPLE_MAX_SIDE,
    Math.max(cols * VIDEO_SAMPLE_GRID_OS, VIDEO_SAMPLE_MIN_SIDE)
  )
  const H = Math.min(
    VIDEO_SAMPLE_MAX_SIDE,
    Math.max(rows * VIDEO_SAMPLE_GRID_OS, VIDEO_SAMPLE_MIN_SIDE)
  )

  if (!videoPixelFrameScratch || videoPixelFrameScratch.w !== W || videoPixelFrameScratch.h !== H) {
    videoPixelFrameScratch = {
      canvas: document.createElement('canvas'),
      w: W,
      h: H,
    }
  }
  const c = videoPixelFrameScratch.canvas
  c.width = W
  c.height = H
  const ctx = c.getContext('2d', { willReadFrequently: true })
  if (!ctx) return empty

  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, W, H)
  ctx.imageSmoothingEnabled = false

  let dx = 0
  let dy = 0
  let dw = W
  let dh = H

  if (fit !== 'stretch' && iw > 0 && ih > 0) {
    const sContain = Math.min(W / iw, H / ih)
    const sCover = Math.max(W / iw, H / ih)
    const s = fit === 'contain' ? sContain : sCover
    dw = iw * s
    dh = ih * s
    dx = (W - dw) / 2
    dy = (H - dh) / 2
  }
  dx = Math.round(dx)
  dy = Math.round(dy)
  dw = Math.round(dw)
  dh = Math.round(dh)

  ctx.drawImage(source, dx, dy, dw, dh)
  const { data } = ctx.getImageData(0, 0, W, H)
  return sampleImageDataToVideoFrame(
    data,
    W,
    H,
    rows,
    cols,
    samplesPerCell,
    invert
  )
}

/** Один кадр в ImageBitmap → матрица (медленнее decode-canvas-пайплайна из-за лишнего GPU-битмапа). */
export function videoBitmapToPixelFrame(
  bitmap: ImageBitmap,
  rows: number,
  cols: number,
  fit: ImageFit,
  samplesPerCell: number,
  invert: boolean
): Frame {
  return videoImageSourceToPixelFrame(
    bitmap,
    bitmap.width,
    bitmap.height,
    rows,
    cols,
    fit,
    samplesPerCell,
    invert
  )
}

/**
 * Кадр уже нарисован на canvas cw×ch (как в loadVideoPixelFrames) — без createImageBitmap.
 */
export function videoDecodeCanvasToPixelFrame(
  canvas: HTMLCanvasElement,
  cw: number,
  ch: number,
  rows: number,
  cols: number,
  fit: ImageFit,
  samplesPerCell: number,
  invert: boolean
): Frame {
  return videoImageSourceToPixelFrame(
    canvas,
    cw,
    ch,
    rows,
    cols,
    fit,
    samplesPerCell,
    invert
  )
}

export type ExtractVideoPixelFramesParams = {
  src: string
  rows: number
  cols: number
  sampleFps: number
  imageFit: ImageFit
  imageInvert: boolean
  /** Подвыборок на ячейку. По умолчанию 2 (быстрый путь для превью). */
  samplesPerCell?: number
  limits?: VideoPixelLimits
  /** См. `loadVideoPixelFrames` — `done` кадров из `total`. */
  onFrameProgress?: (done: number, total: number) => void
}

/** Заглушка: при переданном mapBitmapToFrame поле не используется декодером. */
const VIDEO_EXTRACT_OPTS_PLACEHOLDER: ImageFrameOptions = {
  fit: 'cover',
  threshold: 0.5,
  samples: 6,
  invert: false,
  dither: 'none',
  mode: 'mono',
}

/**
 * Отдельная цепочка «видео → пиксели»: тот же seek/ canvas в loadVideoPixelFrames,
 * но растр считается только здесь (WebM/VP8 и т.д. без общей логики картинок).
 */
export async function extractVideoPixelFrames(
  params: ExtractVideoPixelFramesParams
): Promise<{ frames: Frame[]; delaysMs: number[] }> {
  const samples = params.samplesPerCell ?? 2
  return loadVideoPixelFrames({
    src: params.src,
    rows: params.rows,
    cols: params.cols,
    sampleFps: params.sampleFps,
    limits: params.limits,
    opts: VIDEO_EXTRACT_OPTS_PLACEHOLDER,
    onFrameProgress: params.onFrameProgress,
    mapDecodeCanvasToFrame: (ctx, cw, ch, rows, cols) =>
      videoDecodeCanvasToPixelFrame(
        ctx.canvas,
        cw,
        ch,
        rows,
        cols,
        params.imageFit,
        samples,
        params.imageInvert
      ),
  })
}
