import type { Frame } from './types'
import {
  clamp01,
  getDefaultContentPadding,
  parseCssColorToRgb,
  spotHalftoneScaleFromIntensity,
} from './utils'

const OFF_PIXEL_RGB = { r: 26, g: 26, b: 26 }
const offA = 0.08
const onA = 0.92

export type GlyphDialImageRenderParams = {
  size: number
  width?: number
  height?: number
  contentPadding?: number
  rows: number
  cols: number
  shape: 'circle' | 'rect'
  cornerRadius: number
  pixelShape: 'circle' | 'square'
  pixelColor: string
  mapIntensityToDotRadius?: boolean
  pixelGapRatio?: number
  spotHalftoneSizeExponent?: number
  spotHalftoneMinScale?: number
  spotHalftoneMaxScale?: number
  spotHalftoneIntensityFloor?: number
  matrixBackgroundMode?: 'gradient' | 'solid'
  matrixSolidBackgroundColor?: string
  gridRotationDeg?: number
}

function pathRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rw: number,
  rh: number,
  r: number
) {
  const rr = Math.max(0, Math.min(r, Math.min(rw, rh) / 2))
  ctx.beginPath()
  if (
    typeof (ctx as unknown as { roundRect?: () => void }).roundRect ===
    'function'
  ) {
    ;(
      ctx as unknown as {
        roundRect: (
          a: number,
          b: number,
          c: number,
          d: number,
          e: number
        ) => void
      }
    ).roundRect(x, y, rw, rh, rr)
    return
  }
  ctx.moveTo(x + rr, y)
  ctx.lineTo(x + rw - rr, y)
  ctx.quadraticCurveTo(x + rw, y, x + rw, y + rr)
  ctx.lineTo(x + rw, y + rh - rr)
  ctx.quadraticCurveTo(x + rw, y + rh, x + rw - rr, y + rh)
  ctx.lineTo(x + rr, y + rh)
  ctx.quadraticCurveTo(x, y + rh, x, y + rh - rr)
  ctx.lineTo(x, y + rr)
  ctx.quadraticCurveTo(x, y, x + rr, y)
}

/**
 * Один кадр «картинки» в сетке — та же геометрия и альфы, что в drawLoop (без скролла и полосы текста).
 */
export function renderGlyphDialImageFrame(
  ctx: CanvasRenderingContext2D,
  params: GlyphDialImageRenderParams,
  active: Frame
): void {
  const w = params.width ?? params.size
  const h = params.height ?? params.size
  const rows = params.rows
  const cols = params.cols
  const padDefault = getDefaultContentPadding(w, h)
  const pad = Math.max(
    0,
    Math.min(params.contentPadding ?? padDefault, Math.min(w, h) * 0.22)
  )

  const cx = w / 2
  const cy = h / 2
  const radiusX = w * 0.49
  const radiusY = h * 0.49
  const contentRadiusX = Math.max(1, radiusX - pad)
  const contentRadiusY = Math.max(1, radiusY - pad)

  const innerW = Math.max(1, w - pad * 2)
  const innerH = Math.max(1, h - pad * 2)
  const cellW = innerW / cols
  const cellH = innerH / rows
  const cellMin = Math.min(cellW, cellH)
  const gapRatio = Math.max(
    0.04,
    Math.min(0.45, params.pixelGapRatio ?? 0.2)
  )
  const gapPx = cellMin * gapRatio
  const dotRx = Math.max(0.25, (cellW - gapPx) / 2)
  const dotRy = Math.max(0.25, (cellH - gapPx) / 2)
  const dotR = (cellMin - gapPx) / 2
  const dotS = dotR * 2

  const pixelRgb = parseCssColorToRgb(params.pixelColor)
  const offFillStr = `rgb(${OFF_PIXEL_RGB.r},${OFF_PIXEL_RGB.g},${OFF_PIXEL_RGB.b})`
  const onFillStr = `rgb(${pixelRgb.r},${pixelRgb.g},${pixelRgb.b})`

  const matrixBgMode = params.matrixBackgroundMode ?? 'gradient'
  const bgFillStyle: CanvasGradient | string =
    matrixBgMode === 'solid'
      ? (() => {
          const rgb = parseCssColorToRgb(
            params.matrixSolidBackgroundColor ?? '#000000'
          )
          return `rgb(${rgb.r},${rgb.g},${rgb.b})`
        })()
      : (() => {
          const g = ctx.createRadialGradient(
            cx,
            cy,
            Math.min(radiusX, radiusY) * 0.1,
            cx,
            cy,
            Math.max(radiusX, radiusY) * 1.2
          )
          g.addColorStop(0, '#0c0c0c')
          g.addColorStop(1, '#050505')
          return g
        })()

  const contentCx = pad + innerW / 2
  const contentCy = pad + innerH / 2
  const spotHalftoneSizeExponent = params.spotHalftoneSizeExponent ?? 0.5
  const spotHalftoneMinScale = params.spotHalftoneMinScale ?? 0.04
  const spotHalftoneMaxScale = params.spotHalftoneMaxScale ?? 0.98
  const spotHalftoneIntensityFloor = clamp01(
    params.spotHalftoneIntensityFloor ?? 0
  )
  const gridRotationDeg = params.gridRotationDeg ?? 0

  const nCells = rows * cols
  const shape = params.shape
  const edgeFadeCache: Float32Array | null =
    shape === 'circle'
      ? (() => {
          const arr = new Float32Array(nCells)
          let i = 0
          for (let y = 0; y < rows; y++) {
            for (let x = 0; x < cols; x++) {
              const px = pad + (x + 0.5) * cellW
              const py = pad + (y + 0.5) * cellH
              const dx = px - cx
              const dy = py - cy
              const distNorm = Math.sqrt(
                (dx / contentRadiusX) ** 2 + (dy / contentRadiusY) ** 2
              )
              arr[i] = distNorm > 1 ? -1 : clamp01((1 - distNorm) / 0.18)
              i++
            }
          }
          return arr
        })()
      : null

  const strip = active.stripCols
  const hasRgb = Boolean(active.rgb)
  const shift = 0
  const pixelShape = params.pixelShape
  const spotHalftone =
    Boolean(params.mapIntensityToDotRadius) &&
    !hasRgb &&
    (pixelShape === 'circle' || pixelShape === 'square')

  const drawCellCircle = (px: number, py: number) => {
    ctx.beginPath()
    ctx.ellipse(px, py, dotRx, dotRy, 0, 0, Math.PI * 2)
    ctx.fill()
  }

  const drawCellAt = (px: number, py: number) => {
    if (pixelShape === 'circle') {
      drawCellCircle(px, py)
    } else {
      ctx.fillRect(px - dotS / 2, py - dotS / 2, dotS, dotS)
    }
  }

  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, w, h)

  ctx.save()
  if (shape === 'circle') {
    ctx.beginPath()
    if (typeof ctx.ellipse === 'function') {
      ctx.ellipse(cx, cy, radiusX, radiusY, 0, 0, Math.PI * 2)
    } else {
      ctx.arc(cx, cy, Math.min(radiusX, radiusY), 0, Math.PI * 2)
    }
    ctx.clip()
  } else {
    pathRoundedRect(ctx, 0.5, 0.5, w - 1, h - 1, params.cornerRadius)
    ctx.clip()
  }

  ctx.fillStyle = bgFillStyle
  ctx.fillRect(0, 0, w, h)

  const rotRad = (gridRotationDeg * Math.PI) / 180
  const applyGridRot = Math.abs(rotRad) > 1e-6
  if (applyGridRot) {
    ctx.save()
    ctx.translate(contentCx, contentCy)
    ctx.rotate(rotRad)
    ctx.translate(-contentCx, -contentCy)
  }

  if (!hasRgb && !spotHalftone) {
    ctx.fillStyle = offFillStr
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const ci = y * cols + x
        if (edgeFadeCache && edgeFadeCache[ci] < 0) continue
        const px = pad + (x + 0.5) * cellW
        const py = pad + (y + 0.5) * cellH
        const sx = (x + shift) % strip
        const idx = y * strip + sx
        const rawPix = (active.intensity[idx] ?? 0) / 255
        if (rawPix >= 0.01) continue
        drawCellAt(px, py)
      }
    }
  }

  ctx.globalAlpha = 1
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const ci = y * cols + x
      if (edgeFadeCache && edgeFadeCache[ci] < 0) continue
      const edgeFade = edgeFadeCache ? edgeFadeCache[ci] : 1
      const px = pad + (x + 0.5) * cellW
      const py = pad + (y + 0.5) * cellH
      const sx = (x + shift) % strip
      const idx = y * strip + sx
      const rawPix = (active.intensity[idx] ?? 0) / 255
      if (!hasRgb && rawPix < 0.001) continue

      if (spotHalftone) {
        if (rawPix < spotHalftoneIntensityFloor) continue
        const rScale = spotHalftoneScaleFromIntensity(
          rawPix,
          spotHalftoneSizeExponent,
          spotHalftoneMinScale,
          spotHalftoneMaxScale
        )
        const a = 1 * (0.65 + 0.35 * edgeFade)
        if (a < 0.02 || rScale <= 0) continue
        ctx.fillStyle = onFillStr
        ctx.globalAlpha = a
        if (pixelShape === 'circle') {
          ctx.beginPath()
          ctx.ellipse(px, py, dotRx * rScale, dotRy * rScale, 0, 0, Math.PI * 2)
          ctx.fill()
        } else {
          const side = dotS * rScale
          ctx.fillRect(px - side / 2, py - side / 2, side, side)
        }
        ctx.globalAlpha = 1
        continue
      }

      const a = (offA + (onA - offA) * rawPix) * (0.65 + 0.35 * edgeFade)

      if (hasRgb) {
        const j = idx * 3
        const rr = active.rgb![j]!
        const gg = active.rgb![j + 1]!
        const bb = active.rgb![j + 2]!
        ctx.fillStyle = `rgba(${rr},${gg},${bb},${a})`
      } else {
        ctx.fillStyle = onFillStr
        ctx.globalAlpha = a
      }

      drawCellAt(px, py)
      ctx.globalAlpha = 1
    }
  }

  if (applyGridRot) ctx.restore()

  ctx.restore()
}
