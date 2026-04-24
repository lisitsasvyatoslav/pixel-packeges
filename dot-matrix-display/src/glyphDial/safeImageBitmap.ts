/**
 * createImageBitmap() падает с allocation error на очень больших кадрах
 * (память GPU). Обычные картинки даунскейлим умеренно; для GIF — отдельный потолок.
 */

export type ImageBitmapSafeLimits = {
  maxSide: number
  maxPixels: number
}

export const IMAGE_BITMAP_SAFE_LIMITS = {
  maxSide: 2048,
  maxPixels: 2048 * 2048,
} as const

/**
 * Декод GIF по URL. При сбое `createImageBitmap` размер шагами уменьшается в `createImageBitmapSafe`.
 * 8192 — верхняя планка под мощные GPU; на слабых кадр всё равно даунскейлится или падает после ретраев.
 */
export const GIF_FRAME_BITMAP_SAFE_LIMITS: ImageBitmapSafeLimits = {
  maxSide: 8192,
  maxPixels: 8192 * 8192,
}

export function downscaleToSafeBitmapSize(
  w: number,
  h: number,
  limits: ImageBitmapSafeLimits = IMAGE_BITMAP_SAFE_LIMITS
): { outW: number; outH: number } {
  if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) {
    return { outW: 1, outH: 1 }
  }
  let scale = 1
  const { maxSide, maxPixels } = limits
  if (w > maxSide) scale = Math.min(scale, maxSide / w)
  if (h > maxSide) scale = Math.min(scale, maxSide / h)
  const projected = w * h * scale * scale
  if (projected > maxPixels) {
    scale = Math.min(scale, Math.sqrt(maxPixels / (w * h)))
  }
  const outW = Math.max(1, Math.floor(w * scale))
  const outH = Math.max(1, Math.floor(h * scale))
  return { outW, outH }
}

/**
 * Создаёт ImageBitmap, при необходимости через canvas с уменьшением.
 * При сбое выделения уменьшает размер и повторяет.
 */
export async function createImageBitmapSafe(
  source: CanvasImageSource,
  intrinsicW: number,
  intrinsicH: number,
  limits: ImageBitmapSafeLimits = IMAGE_BITMAP_SAFE_LIMITS
): Promise<ImageBitmap> {
  const target = downscaleToSafeBitmapSize(intrinsicW, intrinsicH, limits)
  const fitsWithoutDownscale =
    target.outW === intrinsicW &&
    target.outH === intrinsicH &&
    intrinsicW > 0 &&
    intrinsicH > 0

  if (fitsWithoutDownscale) {
    try {
      return await createImageBitmap(source)
    } catch {
      /* часто помогает путь через canvas */
    }
  }

  if (typeof document === 'undefined') {
    return await createImageBitmap(source)
  }

  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) {
    return await createImageBitmap(source)
  }
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'

  let cw = target.outW
  let ch = target.outH

  for (let attempt = 0; attempt < 12; attempt++) {
    canvas.width = cw
    canvas.height = ch
    try {
      ctx.clearRect(0, 0, cw, ch)
      ctx.drawImage(source, 0, 0, cw, ch)
      return await createImageBitmap(canvas)
    } catch {
      cw = Math.max(1, Math.floor(cw * 0.65))
      ch = Math.max(1, Math.floor(ch * 0.65))
    }
  }

  throw new Error(
    'Не удалось выделить ImageBitmap: изображение слишком большое или нехватка памяти GPU. Попробуйте файл меньшего разрешения.'
  )
}
