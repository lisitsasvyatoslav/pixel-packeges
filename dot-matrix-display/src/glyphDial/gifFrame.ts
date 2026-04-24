import type { Frame } from './types'
import { decodeGifUrlToBitmaps } from './gifDecodeToBitmaps'
import {
  createImageFrameFromBitmap,
  type ImageFrameOptions,
} from './imageFrame'

export type GifFrameResult = {
  frames: Frame[]
  delaysMs: number[]
}

function isGifUrl(src: string): boolean {
  return /\.gif(\?|$)/i.test(src)
}

/** Blob URLs (e.g. from file upload) — используем live path, чтобы GIF анимировался. */
export function isBlobUrl(src: string): boolean {
  return src.startsWith('blob:')
}

/** Data URLs (base64) — тоже live path для анимации GIF. */
export function isDataUrl(src: string): boolean {
  return src.startsWith('data:')
}

/** URL загруженного/встроенного изображения — рендерим <img> в компоненте для анимации. */
export function isLiveGifSrc(src: string): boolean {
  return isBlobUrl(src) || isDataUrl(src)
}

/** Декодированный GIF как ImageBitmap на кадр (нужно .close() после использования). */
export async function loadGifFrameBitmaps(src: string) {
  return decodeGifUrlToBitmaps(src)
}

/** Пикселизация уже декодированных кадров (bitmap не закрываются). */
export function mapGifBitmapsToPixelFrames(
  bitmaps: readonly ImageBitmap[],
  rows: number,
  cols: number,
  opts: ImageFrameOptions
): Frame[] {
  const frames: Frame[] = []
  for (let i = 0; i < bitmaps.length; i++) {
    frames.push(createImageFrameFromBitmap(bitmaps[i]!, rows, cols, opts))
  }
  return frames
}

/**
 * Load GIF from URL, decompress all frames, composite them (with disposal),
 * then convert each full-frame image to a pixel Frame. Returns array of Frames
 * and per-frame delay in milliseconds.
 */
export async function loadGifFrames(
  src: string,
  rows: number,
  cols: number,
  opts: ImageFrameOptions
): Promise<GifFrameResult> {
  const { bitmaps, delaysMs } = await decodeGifUrlToBitmaps(src)
  try {
    const frames = mapGifBitmapsToPixelFrames(bitmaps, rows, cols, opts)
    return { frames, delaysMs }
  } finally {
    for (const b of bitmaps) b.close()
  }
}

export { isGifUrl }
