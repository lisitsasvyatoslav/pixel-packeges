import { FONT_5X7 } from './fonts5x7'
import type { Frame } from './types'

export type TextFrameOptions = {
  text: string
  rows: number
  cols: number
  scale: number
  letterSpacing: number
  yOffset: number
  gapCols: number
  /** Текст один раз по центру полосы, без повтора */
  noRepeat?: boolean
}

export function createTextFrame(opts: TextFrameOptions): Frame {
  const intensityRows = opts.rows
  const upper = (opts.text ?? '').toUpperCase()

  const glyphW = 5 * opts.scale
  const glyphH = 7 * opts.scale
  const adv = glyphW + opts.letterSpacing

  const totalW = upper.length > 0 ? upper.length * adv - opts.letterSpacing : 0
  const startY = Math.floor((intensityRows - glyphH) / 2) + opts.yOffset

  const segmentWidth = totalW + opts.gapCols
  const minStripCols = opts.cols + 1

  let stripCols: number
  let numRepeats: number
  let baseXForRepeat: (rep: number) => number

  if (opts.noRepeat) {
    stripCols = opts.cols
    numRepeats = 1
    // Центр по фактической ширине текста; gapCols только для повторов при скролле, не в ширину строки
    baseXForRepeat = () => Math.max(0, Math.round((opts.cols - totalW) / 2))
  } else {
    stripCols =
      segmentWidth <= 0
        ? minStripCols
        : Math.max(minStripCols, segmentWidth * Math.ceil(minStripCols / segmentWidth))
    numRepeats = segmentWidth <= 0 ? 1 : Math.ceil(stripCols / segmentWidth)
    baseXForRepeat = (rep) => rep * segmentWidth
  }

  const intensity = new Uint8ClampedArray(intensityRows * stripCols)

  for (let rep = 0; rep < numRepeats; rep++) {
    const baseX = baseXForRepeat(rep)
    for (let i = 0; i < upper.length; i++) {
      const ch = upper[i]
      const g = FONT_5X7[ch] ?? FONT_5X7[' ']
      const x0 = baseX + i * adv

      for (let gy = 0; gy < 7; gy++) {
        for (let gx = 0; gx < 5; gx++) {
          if (g[gy][gx] !== '1') continue
          for (let sy = 0; sy < opts.scale; sy++) {
            for (let sx = 0; sx < opts.scale; sx++) {
              const x = x0 + gx * opts.scale + sx
              const y = startY + gy * opts.scale + sy
              if (x >= 0 && x < stripCols && y >= 0 && y < intensityRows) {
                intensity[y * stripCols + x] = 255
              }
            }
          }
        }
      }
    }
  }

  return { rows: intensityRows, cols: opts.cols, stripCols, intensity }
}
