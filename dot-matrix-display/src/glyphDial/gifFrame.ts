import { decompressFrames, parseGIF } from 'gifuct-js'
import type { ParsedFrame } from 'gifuct-js'
import type { Frame } from './types'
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
  const res = await fetch(src)
  if (!res.ok) throw new Error(`Failed to fetch GIF: ${res.status}`)
  const buffer = await res.arrayBuffer()

  let gif: ReturnType<typeof parseGIF>
  let rawFrames: ParsedFrame[]
  try {
    gif = parseGIF(buffer)
    rawFrames = decompressFrames(gif, true) as ParsedFrame[]
  } catch {
    return { frames: [], delaysMs: [] }
  }

  const w = gif.lsd?.width ?? 0
  const h = gif.lsd?.height ?? 0
  const bgIndex = gif.lsd?.backgroundColorIndex ?? 0
  const gct = gif.gct ?? []

  if (typeof document === 'undefined' || rawFrames.length === 0 || w <= 0 || h <= 0) {
    return { frames: [], delaysMs: [] }
  }

  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return { frames: [], delaysMs: [] }

  const bg =
    gct.length > 0 && bgIndex >= 0 && bgIndex < gct.length
      ? gct[bgIndex]
      : null

  const frames: Frame[] = []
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
      const patchImageData = new ImageData(
        patchCopy,
        dims.width,
        dims.height
      )
      ctx.putImageData(patchImageData, dims.left, dims.top)

      previousImageData = ctx.getImageData(0, 0, w, h)
      prevDisposal = disposalType ?? 0

      const bitmap = await createImageBitmap(canvas)
      const pixelFrame = createImageFrameFromBitmap(bitmap, rows, cols, opts)
      bitmap.close()
      frames.push(pixelFrame)
      // Cap per-frame delay so animation stays snappy (~20 FPS min)
      const rawMs = delay ?? 0
      const delayMs = Math.min(50, Math.max(16, rawMs))
      delaysMs.push(delayMs)
    } catch {
      // skip broken frame, keep previous
    }
  }

  return { frames, delaysMs }
}

export { isGifUrl }
