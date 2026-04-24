import type { Frame, ImageDither, ImageFit, ImageMode } from './types'
import { createImageBitmapSafe } from './safeImageBitmap'
import { clamp01 } from './utils'

/** Семплинг картинки/GIF в матрицу: больше — детальнее, тяжелее CPU/RAM. */
const MAX_IMAGE_SAMPLE_SIDE = 4096

export type ImageFrameOptions = {
  fit: ImageFit
  threshold: number
  samples: number
  invert: boolean
  dither: ImageDither
  mode: ImageMode
  /**
   * Для видео: яркость ячейки ≈ линейная от cov (после invert), без «окна» mono вокруг adaptiveThr.
   * Иначе при contain + светлых полях средняя яркость высокая → тёмный ролик в центре обнуляется → пустая сетка.
   */
  videoLinearLuma?: boolean
}

export type LoadImageBitmapFromSrcOptions = {
  signal?: AbortSignal
}

/** crossOrigin для чужого origin; для blob/data/того же origin не ставим — меньше сбоев decode. */
function corsAnonymousNeeded(src: string): boolean {
  if (typeof window === 'undefined') return false
  if (src.startsWith('blob:') || src.startsWith('data:')) return false
  try {
    const u = new URL(src, window.location.href)
    return u.origin !== window.location.origin
  } catch {
    return false
  }
}

async function loadImageElementForBitmap(
  src: string,
  signal?: AbortSignal
): Promise<HTMLImageElement> {
  if (signal?.aborted) {
    throw new DOMException('Aborted', 'AbortError')
  }

  const img = new Image()
  img.decoding = 'async'
  if (corsAnonymousNeeded(src)) {
    img.crossOrigin = 'anonymous'
  }
  img.src = src

  await new Promise<void>((resolve, reject) => {
    const cleanup = () => {
      img.removeEventListener('load', onLoad)
      img.removeEventListener('error', onError)
      signal?.removeEventListener('abort', onAbort)
    }
    const onLoad = () => {
      cleanup()
      resolve()
    }
    const onError = () => {
      cleanup()
      reject(
        new Error(
          'Изображение не загрузилось или формат не поддерживается.'
        )
      )
    }
    const onAbort = () => {
      cleanup()
      reject(new DOMException('Aborted', 'AbortError'))
    }

    signal?.addEventListener('abort', onAbort)

    if (img.complete) {
      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
        cleanup()
        resolve()
        return
      }
      cleanup()
      reject(
        new Error(
          'Не удалось декодировать изображение (битый кадр или нулевой размер).'
        )
      )
      return
    }

    img.addEventListener('load', onLoad, { once: true })
    img.addEventListener('error', onError, { once: true })
  })

  if (signal?.aborted) {
    throw new DOMException('Aborted', 'AbortError')
  }

  if (img.naturalWidth <= 0 || img.naturalHeight <= 0) {
    throw new Error(
      'Не удалось декодировать изображение. Попробуйте другой файл или URL.'
    )
  }

  try {
    await img.decode()
  } catch {
    /* decode() иногда падает при гонках; createImageBitmap обычно всё равно работает */
  }

  return img
}

export async function loadImageBitmapFromSrc(
  src: string,
  options?: LoadImageBitmapFromSrcOptions
): Promise<ImageBitmap> {
  const img = await loadImageElementForBitmap(src, options?.signal)
  return createImageBitmapSafe(img, img.naturalWidth, img.naturalHeight)
}

/** Пул canvas для live GIF — не создавать элемент на каждый кадр. */
export type ImageSampleCanvasPool = {
  canvas: HTMLCanvasElement | null
  w: number
  h: number
}

/** Create a Frame from current frame of an HTMLImageElement (e.g. animated GIF). Sync. */
export function createImageFrameFromImage(
  img: HTMLImageElement,
  rows: number,
  cols: number,
  opts: ImageFrameOptions,
  pool?: ImageSampleCanvasPool
): Frame {
  if (typeof document === 'undefined' || !img.complete || !img.naturalWidth) {
    const stripCols = cols
    const intensity = new Uint8ClampedArray(rows * stripCols)
    const rgb = opts.mode === 'color' ? new Uint8ClampedArray(rows * stripCols * 3) : undefined
    return { rows, cols, stripCols, intensity, rgb }
  }
  const os = 12
  const W = Math.min(MAX_IMAGE_SAMPLE_SIDE, Math.max(cols * os, 240))
  const H = Math.min(MAX_IMAGE_SAMPLE_SIDE, Math.max(rows * os, 240))
  let c: HTMLCanvasElement
  if (pool) {
    if (!pool.canvas || pool.w !== W || pool.h !== H) {
      pool.canvas = document.createElement('canvas')
      pool.canvas.width = W
      pool.canvas.height = H
      pool.w = W
      pool.h = H
    }
    c = pool.canvas
  } else {
    c = document.createElement('canvas')
    c.width = W
    c.height = H
  }
  const ctx = c.getContext('2d', { willReadFrequently: true })
  if (!ctx) {
    const stripCols = cols
    return { rows, cols, stripCols, intensity: new Uint8ClampedArray(rows * cols), rgb: undefined }
  }
  ctx.clearRect(0, 0, W, H)
  const iw = img.naturalWidth
  const ih = img.naturalHeight
  let dx = 0, dy = 0, dw = W, dh = H
  if (opts.fit !== 'stretch' && iw > 0 && ih > 0) {
    const s = opts.fit === 'contain' ? Math.min(W / iw, H / ih) : Math.max(W / iw, H / ih)
    dw = iw * s
    dh = ih * s
    dx = (W - dw) / 2
    dy = (H - dh) / 2
  }
  dx = Math.round(dx)
  dy = Math.round(dy)
  dw = Math.round(dw)
  dh = Math.round(dh)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(img, dx, dy, dw, dh)
  const imgData = ctx.getImageData(0, 0, W, H).data
  return buildFrameFromImageData(imgData, W, H, rows, cols, opts)
}

export function createImageFrameFromBitmap(
  bitmap: ImageBitmap,
  rows: number,
  cols: number,
  opts: ImageFrameOptions
): Frame {
  const stripCols = cols
  const intensity = new Uint8ClampedArray(rows * stripCols)
  const rgb = opts.mode === 'color' ? new Uint8ClampedArray(rows * stripCols * 3) : undefined

  if (typeof document === 'undefined') return { rows, cols, stripCols, intensity, rgb }

  const os = 12
  const W = Math.min(MAX_IMAGE_SAMPLE_SIDE, Math.max(cols * os, 240))
  const H = Math.min(MAX_IMAGE_SAMPLE_SIDE, Math.max(rows * os, 240))

  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const ctx = c.getContext('2d', { willReadFrequently: true })
  if (!ctx) return { rows, cols, stripCols, intensity, rgb }

  ctx.clearRect(0, 0, W, H)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'

  const iw = bitmap.width
  const ih = bitmap.height

  let dx = 0
  let dy = 0
  let dw = W
  let dh = H

  if (opts.fit !== 'stretch' && iw > 0 && ih > 0) {
    const sContain = Math.min(W / iw, H / ih)
    const sCover = Math.max(W / iw, H / ih)
    const s = opts.fit === 'contain' ? sContain : sCover
    dw = iw * s
    dh = ih * s
    dx = (W - dw) / 2
    dy = (H - dh) / 2
  }
  dx = Math.round(dx)
  dy = Math.round(dy)
  dw = Math.round(dw)
  dh = Math.round(dh)

  ctx.drawImage(bitmap, dx, dy, dw, dh)
  const imgData = ctx.getImageData(0, 0, W, H).data
  return buildFrameFromImageData(imgData, W, H, rows, cols, opts)
}

/** Sample mean luminance from image (every 4th pixel) for adaptive threshold. */
function sampleMeanLuminance(img: Uint8ClampedArray): number {
  let sum = 0
  let count = 0
  for (let i = 0; i < img.length - 3; i += 16) {
    const r = img[i] / 255
    const g = img[i + 1] / 255
    const b = img[i + 2] / 255
    const a = img[i + 3] / 255
    sum += a * (0.2126 * r + 0.7152 * g + 0.0722 * b)
    count += 1
  }
  return count > 0 ? sum / count : 0.5
}

function buildFrameFromImageData(
  img: Uint8ClampedArray,
  W: number,
  H: number,
  rows: number,
  cols: number,
  opts: ImageFrameOptions
): Frame {
  const stripCols = cols
  const intensity = new Uint8ClampedArray(rows * stripCols)
  const rgb = opts.mode === 'color' ? new Uint8ClampedArray(rows * stripCols * 3) : undefined
  const cellW = W / cols
  const cellH = H / rows
  const n = Math.max(2, Math.min(10, Math.floor(opts.samples)))
  const thr0 = clamp01(opts.threshold)
  const meanLum = sampleMeanLuminance(img)
  const adaptiveThr = clamp01(0.45 * thr0 + 0.55 * meanLum)
  const bayer4 = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5],
  ] as const
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      let lumSum = 0, aSum = 0, rSum = 0, gSum = 0, bSum = 0
      for (let sy = 0; sy < n; sy++) {
        for (let sx = 0; sx < n; sx++) {
          const px = (x + (sx + 0.5) / n) * cellW
          const py = (y + (sy + 0.5) / n) * cellH
          const ix = Math.min(W - 1, Math.max(0, Math.floor(px)))
          const iy = Math.min(H - 1, Math.max(0, Math.floor(py)))
          const i = (iy * W + ix) * 4
          const r = img[i] / 255, g = img[i + 1] / 255, b = img[i + 2] / 255, a = img[i + 3] / 255
          const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b
          lumSum += a * lum
          aSum += a
          if (rgb) {
            rSum += a * r
            gSum += a * g
            bSum += a * b
          }
        }
      }
      let cov = lumSum / (n * n)
      if (opts.invert) cov = 1 - cov
      const idx = y * stripCols + x
      if (opts.mode === 'binary') {
        let thr = adaptiveThr
        if (opts.dither === 'bayer4') {
          const d = bayer4[y & 3][x & 3] / 16
          thr = clamp01(adaptiveThr + (d - 0.5) * 0.24)
        }
        intensity[idx] = cov >= thr ? 255 : 0
      } else if (opts.mode === 'mono') {
        if (opts.videoLinearLuma) {
          let t = clamp01(cov)
          t = Math.pow(t, 0.88)
          intensity[idx] = Math.round(t * 255)
        } else {
          const monoCenter = adaptiveThr
          let t = clamp01((cov - (monoCenter - 0.3)) / 0.6)
          if (opts.dither === 'bayer4') {
            const d = bayer4[y & 3][x & 3] / 16
            t = clamp01(t + (d - 0.5) * 0.12)
          }
          intensity[idx] = Math.round(Math.pow(t * t * (3 - 2 * t), 1.35) * 255)
        }
      } else {
        if (opts.videoLinearLuma) {
          let t = clamp01(cov)
          t = Math.pow(t, 0.88)
          intensity[idx] = Math.round(t * 255)
        } else {
          const scale = Math.max(1e-3, thr0)
          let norm = clamp01(cov / scale)
          if (opts.dither === 'bayer4') {
            const d = bayer4[y & 3][x & 3] / 16
            norm = clamp01(norm + (d - 0.5) * 0.18)
          }
          intensity[idx] = Math.round(Math.pow(norm, 0.72) * 255)
        }
      }
      if (rgb) {
        const denom = aSum > 1e-6 ? aSum : 1
        const j = idx * 3
        rgb[j] = Math.round(clamp01(rSum / denom) * 255)
        rgb[j + 1] = Math.round(clamp01(gSum / denom) * 255)
        rgb[j + 2] = Math.round(clamp01(bSum / denom) * 255)
      }
    }
  }
  return { rows, cols, stripCols, intensity, rgb }
}
