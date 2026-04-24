/// <reference path="./gifenc.d.ts" />
import { GIFEncoder, applyPalette, quantize } from 'gifenc'

import { drawGridSnapshotToCanvas } from './gridExportCore'
import type { PixelGridExportSnapshot } from './gridExportCore'

export function encodeGridSnapshotsToGifBlob(
  frames: PixelGridExportSnapshot[],
  delayMs: number
): Blob | null {
  if (typeof document === 'undefined') return null
  if (frames.length === 0) return null

  const delay = Math.min(2000, Math.max(16, Math.round(delayMs)))
  const gif = GIFEncoder()

  for (let i = 0; i < frames.length; i++) {
    const canvas = drawGridSnapshotToCanvas(frames[i]!)
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return null
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
    const palette = quantize(imageData.data, 256)
    const index = applyPalette(imageData.data, palette)
    gif.writeFrame(index, canvas.width, canvas.height, { palette, delay })
  }

  gif.finish()
  return new Blob([new Uint8Array(gif.bytes())], { type: 'image/gif' })
}
