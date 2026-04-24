/// <reference path="./gifenc.d.ts" />
import { GIFEncoder, applyPalette, quantize } from 'gifenc'

import {
  renderGlyphDialImageFrame,
  type GlyphDialImageRenderParams,
} from './renderGlyphDialImageFrame'
import type { Frame } from './types'

export type PixelAnimationGifExportParams = GlyphDialImageRenderParams & {
  /** Как у DotMatrixDisplay / drawLoop: скорость смены кадров в экспортируемом GIF. */
  gifFps?: number
}

const MAX_GIF_COLORS = 96
const TARGET_PALETTE_SAMPLE_PIXELS = 300_000

function bytesEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false
  }
  return true
}

function buildGlobalPalette(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  frames: Frame[],
  params: PixelAnimationGifExportParams
): number[][] {
  const totalPixels = Math.max(1, frames.length * w * h)
  const sampleEvery = Math.max(
    1,
    Math.ceil(totalPixels / TARGET_PALETTE_SAMPLE_PIXELS)
  )
  const samples: number[] = []

  for (let i = 0; i < frames.length; i++) {
    renderGlyphDialImageFrame(ctx, params, frames[i]!)
    const rgba = ctx.getImageData(0, 0, w, h).data
    for (let p = 0, px = 0; p < rgba.length; p += 4, px++) {
      if (px % sampleEvery !== 0) continue
      samples.push(rgba[p]!, rgba[p + 1]!, rgba[p + 2]!, rgba[p + 3]!)
    }
  }

  const source =
    samples.length > 0 ? Uint8Array.from(samples) : ctx.getImageData(0, 0, w, h).data
  return quantize(source, MAX_GIF_COLORS)
}

/**
 * Собирает анимированный GIF из уже пикселизированных кадров (после loadGifFrames).
 * Длительность каждого кадра совпадает с превью на дисплее: `1000 / gifFps` мс (как в drawLoop),
 * а не тайминги из файла-источника.
 * Параметр `delaysMs` оставлен для совместимости API и не влияет на тайминг.
 * Возвращает null в SSR или если кадров нет.
 */
export function encodePixelAnimationGifBlob(
  frames: Frame[],
  _delaysMs: number[],
  params: PixelAnimationGifExportParams
): Blob | null {
  if (typeof document === 'undefined') return null
  if (frames.length === 0) return null

  const w = Math.max(1, Math.floor(params.width ?? params.size))
  const h = Math.max(1, Math.floor(params.height ?? params.size))

  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return null

  const fps = Math.max(1, Math.min(60, params.gifFps ?? 15))
  const delay = Math.min(2000, Math.max(16, Math.round(1000 / fps)))

  const palette = buildGlobalPalette(ctx, w, h, frames, params)
  const gif = GIFEncoder()
  let pendingIndex: Uint8Array | null = null
  let pendingDelay = 0

  const flushPending = () => {
    if (!pendingIndex) return
    gif.writeFrame(pendingIndex, w, h, { palette, delay: pendingDelay })
    pendingIndex = null
    pendingDelay = 0
  }

  for (let i = 0; i < frames.length; i++) {
    renderGlyphDialImageFrame(ctx, params, frames[i]!)
    const imageData = ctx.getImageData(0, 0, w, h)
    const index = applyPalette(imageData.data, palette)
    if (pendingIndex && bytesEqual(pendingIndex, index)) {
      pendingDelay = Math.min(60_000, pendingDelay + delay)
      continue
    }
    flushPending()
    pendingIndex = index
    pendingDelay = delay
  }
  flushPending()
  gif.finish()
  const out = gif.bytes()
  return new Blob([new Uint8Array(out)], { type: 'image/gif' })
}
