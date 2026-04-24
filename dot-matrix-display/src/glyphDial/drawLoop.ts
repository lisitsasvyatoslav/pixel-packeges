import {
  createImageFrameFromImage,
  type ImageSampleCanvasPool,
} from './imageFrame'
import type { Frame } from './types'
import {
  clamp01,
  getDefaultContentPadding,
  parseCssColorToRgb,
  spotHalftoneScaleFromIntensity,
} from './utils'

/** Шум в «паразитной полосе» (детерминированно, без Math.random в rAF) */
function bandNoiseHash(x: number, y: number, q: number): number {
  let h = (x * 131 + y * 17 + q * 521) | 0
  h = (h ^ (h >>> 9)) * 0x85ebca6b
  return (((h >>> 0) & 0xffff) / 65535) * 0.92 + 0.05
}

export type GlyphDialDrawParams = {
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
  baseFrame: Frame
  imageFrame: Frame | null
  imageFrames: Frame[] | null
  imageFrameDelaysMs: number[]
  gifImage: HTMLImageElement | null
  imageFrameOpts: import('./imageFrame').ImageFrameOptions | null
  /** Target FPS for GIF animation (lower = slower). Default 15. */
  gifFps?: number
  scroll: boolean
  scrollSpeed: number
  scrollGap: number
  /** Паразитная полоса: узкий горизонтальный шум проходит сверху вниз, за ней — стабильный текст */
  textEntranceRollBand?: boolean
  /** Длительность прохода полосы, мс (по умолчанию ~950) */
  textEntranceRollBandMs?: number
  /**
   * Построчное появление текста сверху вниз (дискретные строки). Имеет приоритет над
   * `textEntranceRollBand`.
   */
  textEntranceRowReveal?: boolean
  /** Длительность построчного появления, мс; если не задано — как у roll band */
  textEntranceRowRevealMs?: number
  /**
   * Режим spot-halftone: яркость ячейки задаёт размер пятна (эллипс или квадрат), не прозрачность
   * (тёмный фон + пятна pixelColor).
   */
  mapIntensityToDotRadius?: boolean
  /** Доля зазора между пикселями от меньшей стороны ячейки (0.04…0.45). По умолчанию 0.2. */
  pixelGapRatio?: number
  /** Степень в формуле размера: r ∝ яркость^exponent (0.5 ≈ √, 1 — линейно). */
  spotHalftoneSizeExponent?: number
  /** Нижний порог масштаба пятна (не рисуем меньше). По умолчанию 0.04. */
  spotHalftoneMinScale?: number
  /** Масштаб при полной яркости (≤ 1). По умолчанию 0.98. */
  spotHalftoneMaxScale?: number
  /**
   * Spot-halftone: не рисовать пятно, если яркость ячейки &lt; порога (0…1).
   * Убирает мелкие точки на тёмном фоне; остаются крупные пятна на светлых участках.
   */
  spotHalftoneIntensityFloor?: number
  /** Фон под сеткой: градиент как раньше или сплошной цвет. */
  matrixBackgroundMode?: 'gradient' | 'solid'
  /** Для matrixBackgroundMode === 'solid'. */
  matrixSolidBackgroundColor?: string
  /** Поворот сетки пикселей вокруг центра контента, градусы (только режим картинки/GIF, не текст). */
  gridRotationDeg?: number
  /**
   * Пока true — продолжаем rAF, чтобы после асинхронного декода (видео/GIF с URL) подхватить кадры.
   * Иначе первый кадр без кадров останавливает анимацию и холст не обновится.
   */
  pendingImageDecode?: boolean
}

export function startGlyphDialDrawLoop(
  canvas: HTMLCanvasElement,
  params: GlyphDialDrawParams
): () => void {
  const ctx = canvas.getContext('2d')
  if (!ctx) return () => {}

  const w = params.width ?? params.size
  const h = params.height ?? params.size
  const padDefault = getDefaultContentPadding(w, h)
  const pad = Math.max(
    0,
    Math.min(params.contentPadding ?? padDefault, Math.min(w, h) * 0.22)
  )

  const dpr = Math.max(1, Math.floor(window.devicePixelRatio || 1))
  canvas.width = Math.floor(w * dpr)
  canvas.height = Math.floor(h * dpr)
  canvas.style.width = `${w}px`
  canvas.style.height = `${h}px`
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

  const cx = w / 2
  const cy = h / 2
  const radiusX = w * 0.49
  const radiusY = h * 0.49
  const contentRadiusX = Math.max(1, radiusX - pad)
  const contentRadiusY = Math.max(1, radiusY - pad)

  const innerW = Math.max(1, w - pad * 2)
  const innerH = Math.max(1, h - pad * 2)
  const cellW = innerW / params.cols
  const cellH = innerH / params.rows
  const cellMin = Math.min(cellW, cellH)
  /** Единый зазор между пикселями (доля от ячейки), одинаковый по горизонтали и вертикали */
  const gapRatio = Math.max(
    0.04,
    Math.min(0.45, params.pixelGapRatio ?? 0.2)
  )
  const gapPx = cellMin * gapRatio
  /** Радиусы по X/Y: зазор между «кругами» тогда один и тот же (gapPx) по обеим осям */
  const dotRx = Math.max(0.25, (cellW - gapPx) / 2)
  const dotRy = Math.max(0.25, (cellH - gapPx) / 2)
  const dotR = (cellMin - gapPx) / 2
  const dotS = dotR * 2

  const pixelRgb = parseCssColorToRgb(params.pixelColor)

  const offA = 0.08
  const onA = 0.92
  /** Цвет неактивного пикселя — как в сетке pixel-grids-ui (PIXEL_OFF), без оттенка pixelColor */
  const OFF_PIXEL_RGB = { r: 26, g: 26, b: 26 }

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

  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches

  const pathRoundedRect = (
    x: number,
    y: number,
    rw: number,
    rh: number,
    r: number
  ) => {
    const rr = Math.max(0, Math.min(r, Math.min(rw, rh) / 2))
    ctx.beginPath()
    if (
      typeof (ctx as unknown as { roundRect?: () => void }).roundRect ===
      'function'
    ) {
      ;(ctx as unknown as { roundRect: (a: number, b: number, c: number, d: number, e: number) => void }).roundRect(
        x,
        y,
        rw,
        rh,
        rr
      )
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

  let raf = 0
  const start = performance.now()
  const {
    baseFrame,
    imageFrame,
    imageFrames,
    imageFrameDelaysMs: _imageFrameDelaysMs,
    gifImage,
    imageFrameOpts,
    gifFps = 15,
    rows,
    cols,
    shape,
    cornerRadius,
    pixelShape: _pixelShape,
    scroll,
    scrollSpeed,
    mapIntensityToDotRadius = false,
    spotHalftoneSizeExponent = 0.5,
    spotHalftoneMinScale = 0.04,
    spotHalftoneMaxScale = 0.98,
    spotHalftoneIntensityFloor = 0,
    gridRotationDeg = 0,
    pendingImageDecode = false,
  } = params

  const isGifAnimation = Boolean(imageFrames?.length)
  const isLiveGif = Boolean(gifImage && imageFrameOpts)
  const hasRasterImage =
    (isGifAnimation && Boolean(imageFrames?.length)) ||
    isLiveGif ||
    imageFrame != null

  const fps = Math.max(1, Math.min(60, gifFps ?? 15))
  const GIF_FRAME_MS = 1000 / fps
  const LIVE_GIF_SAMPLE_MS = Math.round(1000 / fps)

  let liveGifFrame: Frame | null = null
  let liveGifLastSample = 0
  let liveGifSampleScheduled = false
  const liveGifPool: ImageSampleCanvasPool = { canvas: null, w: 0, h: 0 }

  const nCells = rows * cols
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

  const offFillStr = `rgb(${OFF_PIXEL_RGB.r},${OFF_PIXEL_RGB.g},${OFF_PIXEL_RGB.b})`
  const onFillStr = `rgb(${pixelRgb.r},${pixelRgb.g},${pixelRgb.b})`

  const ROLL_BAND_ROWS = 2

  const textRowRevealEnabled =
    Boolean(params.textEntranceRowReveal) && !prefersReduced
  const textRowRevealMs = textRowRevealEnabled
    ? Math.max(
        450,
        Math.min(
          2200,
          params.textEntranceRowRevealMs ??
            params.textEntranceRollBandMs ??
            950
        )
      )
    : 0

  const textRollEnabled =
    Boolean(params.textEntranceRollBand) &&
    !textRowRevealEnabled &&
    !prefersReduced
  const textRollMs = textRollEnabled
    ? Math.max(
        450,
        Math.min(2200, params.textEntranceRollBandMs ?? 950)
      )
    : 0

  const drawCellCircle = (px: number, py: number) => {
    ctx.beginPath()
    ctx.ellipse(px, py, dotRx, dotRy, 0, 0, Math.PI * 2)
    ctx.fill()
  }

  const draw = (t: number) => {
    const currentPixelShape = params.pixelShape
    let active: Frame
    if (isGifAnimation && imageFrames?.length) {
      const elapsedMs = t - start
      const frameIndex =
        Math.floor(elapsedMs / GIF_FRAME_MS) % imageFrames.length
      active = imageFrames[frameIndex] ?? imageFrames[0]
    } else if (isLiveGif && gifImage && imageFrameOpts) {
      if (liveGifSampleScheduled) {
        liveGifFrame = createImageFrameFromImage(
          gifImage,
          rows,
          cols,
          imageFrameOpts,
          liveGifPool
        )
        liveGifLastSample = t
        liveGifSampleScheduled = false
      } else if (liveGifFrame === null) {
        liveGifFrame = createImageFrameFromImage(
          gifImage,
          rows,
          cols,
          imageFrameOpts,
          liveGifPool
        )
        liveGifLastSample = t
      } else if (t - liveGifLastSample >= LIVE_GIF_SAMPLE_MS) {
        liveGifSampleScheduled = true
      }
      active = liveGifFrame ?? baseFrame
    } else {
      active = imageFrame ?? baseFrame
    }
    const isText = !hasRasterImage
    const rollElapsed = t - start
    const rowRevealProgress =
      !isText || textRowRevealMs <= 0
        ? 1
        : Math.min(1, rollElapsed / textRowRevealMs)
    const visibleRows =
      rowRevealProgress >= 1
        ? rows
        : Math.min(rows, Math.ceil(rowRevealProgress * rows - 1e-9))
    const rollProgress =
      !isText || textRollMs <= 0 ? 1 : Math.min(1, rollElapsed / textRollMs)
    const rollNoiseQ = Math.floor(rollElapsed / 42)
    const lead = rollProgress * (rows + ROLL_BAND_ROWS)
    const canScroll =
      isText &&
      scroll &&
      !prefersReduced &&
      active.stripCols > active.cols
    const elapsed = (t - start) / 1000
    let shift: number
    if (canScroll) {
      shift = Math.floor(elapsed * scrollSpeed)
    } else if (isText && active.stripCols > active.cols) {
      shift = Math.floor((active.stripCols - active.cols) / 2)
    } else {
      shift = 0
    }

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
      pathRoundedRect(0.5, 0.5, w - 1, h - 1, cornerRadius)
      ctx.clip()
    }

    ctx.fillStyle = bgFillStyle
    ctx.fillRect(0, 0, w, h)

    const strip = active.stripCols
    const hasRgb = Boolean(active.rgb)

    const textEntranceTPix = (rawPix: number, gx: number, gy: number): number => {
      if (textRowRevealMs > 0) {
        if (rowRevealProgress >= 1) return rawPix
        return gy < visibleRows ? rawPix : 0
      }
      if (textRollMs > 0) {
        if (rollProgress >= 1) return rawPix
        if (gy < lead - ROLL_BAND_ROWS) return rawPix
        if (gy < lead) return bandNoiseHash(gx, gy, rollNoiseQ)
        return 0
      }
      return rawPix
    }

    const spotHalftone =
      mapIntensityToDotRadius &&
      !hasRgb &&
      !isText &&
      (currentPixelShape === 'circle' || currentPixelShape === 'square')

    const rotRad = (gridRotationDeg * Math.PI) / 180
    const applyGridRot = !isText && Math.abs(rotRad) > 1e-6
    if (applyGridRot) {
      ctx.save()
      ctx.translate(contentCx, contentCy)
      ctx.rotate(rotRad)
      ctx.translate(-contentCx, -contentCy)
    }

    const drawCellRect = (x: number, y: number, px: number, py: number) => {
      if (currentPixelShape === 'circle') {
        drawCellCircle(px, py)
      } else if (isText) {
        const cellX = pad + x * cellW
        const cellY = pad + y * cellH
        const cw = x < cols - 1 ? cellW : innerW - (cols - 1) * cellW
        const ch = y < rows - 1 ? cellH : innerH - (rows - 1) * cellH
        const pxX = cellX + gapPx / 2
        const pxY = cellY + gapPx / 2
        const pxW = Math.max(0.5, cw - gapPx)
        const pxH = Math.max(0.5, ch - gapPx)
        ctx.fillRect(pxX, pxY, pxW, pxH)
      } else {
        ctx.fillRect(px - dotS / 2, py - dotS / 2, dotS, dotS)
      }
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
          const tPix = textEntranceTPix(rawPix, x, y)
          if (tPix >= 0.01) continue
          drawCellRect(x, y, px, py)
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
        const tPix = textEntranceTPix(rawPix, x, y)
        if (!hasRgb && tPix < 0.001) continue

        if (spotHalftone) {
          const intensityFloor = clamp01(spotHalftoneIntensityFloor)
          if (tPix < intensityFloor) continue
          const rScale = spotHalftoneScaleFromIntensity(
            tPix,
            spotHalftoneSizeExponent,
            spotHalftoneMinScale,
            spotHalftoneMaxScale
          )
          /* spot-halftone: полная насыщенность цвета пятна (как в макетах #70E0DD) */
          const a = 1 * (0.65 + 0.35 * edgeFade)
          if (a < 0.02 || rScale <= 0) continue
          ctx.fillStyle = onFillStr
          ctx.globalAlpha = a
          if (currentPixelShape === 'circle') {
            ctx.beginPath()
            if (typeof ctx.ellipse === 'function') {
              ctx.ellipse(px, py, dotRx * rScale, dotRy * rScale, 0, 0, Math.PI * 2)
            } else {
              const rr = Math.min(dotRx, dotRy) * rScale
              ctx.arc(px, py, rr, 0, Math.PI * 2)
            }
            ctx.fill()
          } else {
            const side = dotS * rScale
            ctx.fillRect(px - side / 2, py - side / 2, side, side)
          }
          ctx.globalAlpha = 1
          continue
        }

        const a = (offA + (onA - offA) * tPix) * (0.65 + 0.35 * edgeFade)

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

        drawCellRect(x, y, px, py)
        ctx.globalAlpha = 1
      }
    }

    if (applyGridRot) ctx.restore()

    ctx.restore()

    const entranceNeedsRaf =
      isText &&
      ((textRowRevealMs > 0 && rollElapsed < textRowRevealMs) ||
        (textRollMs > 0 && rollElapsed < textRollMs))
    const awaitingDecode =
      pendingImageDecode && rollElapsed < 120_000
    if (
      canScroll ||
      isGifAnimation ||
      isLiveGif ||
      entranceNeedsRaf ||
      awaitingDecode
    ) {
      raf = requestAnimationFrame(draw)
    }
  }

  draw(start)

  return () => {
    if (raf) cancelAnimationFrame(raf)
  }
}
