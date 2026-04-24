import { decompressFrames, parseGIF } from 'gifuct-js'
import {
  createImageBitmapSafe,
  GIF_FRAME_BITMAP_SAFE_LIMITS,
} from './safeImageBitmap'
import type { ParsedFrame } from 'gifuct-js'

export type GifBitmapDecodeResult = {
  bitmaps: ImageBitmap[]
  delaysMs: number[]
}

/**
 * Декодирует GIF в последовательность полных кадров (ImageBitmap).
 * Вызывающий обязан вызвать .close() у каждого bitmap после использования.
 */
export async function decodeGifUrlToBitmaps(
  src: string
): Promise<GifBitmapDecodeResult> {
  const res = await fetch(src)
  if (!res.ok) throw new Error(`Failed to fetch GIF: ${res.status}`)
  const buffer = await res.arrayBuffer()

  let gif: ReturnType<typeof parseGIF>
  let rawFrames: ParsedFrame[]
  try {
    gif = parseGIF(buffer)
    rawFrames = decompressFrames(gif, true) as ParsedFrame[]
  } catch {
    return { bitmaps: [], delaysMs: [] }
  }

  const w = gif.lsd?.width ?? 0
  const h = gif.lsd?.height ?? 0
  const bgIndex = gif.lsd?.backgroundColorIndex ?? 0
  const gct = gif.gct ?? []

  if (typeof document === 'undefined' || rawFrames.length === 0 || w <= 0 || h <= 0) {
    return { bitmaps: [], delaysMs: [] }
  }

  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return { bitmaps: [], delaysMs: [] }

  const bg =
    gct.length > 0 && bgIndex >= 0 && bgIndex < gct.length ? gct[bgIndex] : null

  const bitmaps: ImageBitmap[] = []
  const delaysMs: number[] = []
  let previousImageData: ImageData | null = null
  let prevDisposal = 0

  for (let i = 0; i < rawFrames.length; i++) {
    try {
      const frame = rawFrames[i]
      const { dims, patch, delay, disposalType } = frame

      const patchLen = dims.width * dims.height * 4
      if (!patch || patch.length < patchLen) continue

      if (i === 0) {
        ctx.clearRect(0, 0, w, h)
        if (bg) {
          ctx.fillStyle = `rgb(${bg[0]}, ${bg[1]}, ${bg[2]})`
          ctx.fillRect(0, 0, w, h)
        }
      } else {
        if (prevDisposal === 2) {
          ctx.clearRect(0, 0, w, h)
          if (bg) {
            ctx.fillStyle = `rgb(${bg[0]}, ${bg[1]}, ${bg[2]})`
            ctx.fillRect(0, 0, w, h)
          }
        } else if (prevDisposal === 3 && previousImageData) {
          ctx.putImageData(previousImageData, 0, 0)
        }
      }

      const patchCopy =
        patch.length === patchLen
          ? new Uint8ClampedArray(patch)
          : new Uint8ClampedArray(patch.subarray(0, patchLen))
      const patchImageData = new ImageData(patchCopy, dims.width, dims.height)
      ctx.putImageData(patchImageData, dims.left, dims.top)

      previousImageData = ctx.getImageData(0, 0, w, h)
      prevDisposal = disposalType ?? 0

      const bitmap = await createImageBitmapSafe(
        canvas,
        w,
        h,
        GIF_FRAME_BITMAP_SAFE_LIMITS
      )
      bitmaps.push(bitmap)
      const rawMs = delay ?? 0
      delaysMs.push(Math.min(50, Math.max(16, rawMs)))
    } catch {
      // skip broken frame
    }
  }

  return { bitmaps, delaysMs }
}
