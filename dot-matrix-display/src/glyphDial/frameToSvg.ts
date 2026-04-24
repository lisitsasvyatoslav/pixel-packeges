import type { Frame } from './types'
import {
  clamp01,
  getDefaultContentPadding,
  parseCssColorToRgb,
  spotHalftoneScaleFromIntensity,
} from './utils'

/** Как в drawLoop: «выкл» точка и альфы смешения с pixelColor */
const OFF_PIXEL_RGB = { r: 26, g: 26, b: 26 }
const OFF_A = 0.08
const ON_A = 0.92
/** Spot-halftone: пятна сплошным цветом макета (не приглушать как «лампочки»). */
const SPOT_HALFTONE_ON_A = 1
const GAP_RATIO = 0.2
const ROLL_BAND_ROWS = 2

function fmtNum(v: number): string {
  return Number(v.toFixed(2)).toString()
}

function rgbHex(r: number, g: number, b: number): string {
  const to2 = (n: number) => n.toString(16).padStart(2, '0')
  return `#${to2(r)}${to2(g)}${to2(b)}`
}

/** Детерминированный шум полосы (как drawLoop.bandNoiseHash) */
function bandNoiseHash(x: number, y: number, q: number): number {
  let h = (x * 131 + y * 17 + q * 521) | 0
  h = (h ^ (h >>> 9)) * 0x85ebca6b
  return (((h >>> 0) & 0xffff) / 65535) * 0.92 + 0.05
}

export type DotMatrixContentMode = 'image' | 'text'

export type DotMatrixFrameSvgOptions = {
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
  frame: Frame
  /** `image` — как drawLoop для картинки; `text` — скролл/центрирование и ячейки как у текста */
  contentMode: DotMatrixContentMode
  scroll?: boolean
  scrollSpeed?: number
  textEntranceRollBand?: boolean
  textEntranceRollBandMs?: number
  textEntranceRowReveal?: boolean
  textEntranceRowRevealMs?: number
  /**
   * Момент экспорта для текста: секунды «анимации» drawLoop (скролл = floor(sec * scrollSpeed) колонок).
   * Полоса появления: до конца длительности — шумная полоса; после — чистый текст.
   */
  textExportElapsedSec?: number
  /** Как drawLoop.mapIntensityToDotRadius — image, без RGB; circle или square. */
  mapIntensityToDotRadius?: boolean
  pixelGapRatio?: number
  spotHalftoneSizeExponent?: number
  spotHalftoneMinScale?: number
  spotHalftoneMaxScale?: number
  spotHalftoneIntensityFloor?: number
  matrixBackgroundMode?: 'gradient' | 'solid'
  matrixSolidBackgroundColor?: string
  /** Поворот сетки вокруг центра контента (только image). */
  gridRotationDeg?: number
}

/** @deprecated используйте buildDotMatrixFrameSvg с contentMode: 'image' */
export type StaticImageDotMatrixSvgOptions = Omit<
  DotMatrixFrameSvgOptions,
  | 'contentMode'
  | 'scroll'
  | 'scrollSpeed'
  | 'textEntranceRollBand'
  | 'textEntranceRollBandMs'
  | 'textEntranceRowReveal'
  | 'textEntranceRowRevealMs'
  | 'textExportElapsedSec'
>

/**
 * SVG кадра дисплея: та же геометрия и логика семплинга, что drawLoop для image или text.
 */
export function buildDotMatrixFrameSvg(opts: DotMatrixFrameSvgOptions): string {
  if (typeof document === 'undefined') return ''

  const w = opts.width ?? opts.size
  const h = opts.height ?? opts.size
  const rows = opts.rows
  const cols = opts.cols
  const padDefault = getDefaultContentPadding(w, h)
  const pad = Math.max(
    0,
    Math.min(opts.contentPadding ?? padDefault, Math.min(w, h) * 0.22)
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
    Math.min(0.45, opts.pixelGapRatio ?? GAP_RATIO)
  )
  const gapPx = cellMin * gapRatio
  const dotRx = Math.max(0.25, (cellW - gapPx) / 2)
  const dotRy = Math.max(0.25, (cellH - gapPx) / 2)
  const dotR = (cellMin - gapPx) / 2
  const dotS = dotR * 2

  const pixelRgb = parseCssColorToRgb(opts.pixelColor)
  const onFill = `rgb(${pixelRgb.r},${pixelRgb.g},${pixelRgb.b})`
  const offFill = `rgb(${OFF_PIXEL_RGB.r},${OFF_PIXEL_RGB.g},${OFF_PIXEL_RGB.b})`

  const frame = opts.frame
  const strip = frame.stripCols
  const hasRgb = Boolean(frame.rgb)
  const isText = opts.contentMode === 'text'
  const spotHalftone =
    Boolean(opts.mapIntensityToDotRadius) &&
    !hasRgb &&
    opts.contentMode === 'image' &&
    (opts.pixelShape === 'circle' || opts.pixelShape === 'square')

  const contentCx = pad + innerW / 2
  const contentCy = pad + innerH / 2
  const spotHalftoneSizeExponent = opts.spotHalftoneSizeExponent ?? 0.5
  const spotHalftoneMinScale = opts.spotHalftoneMinScale ?? 0.04
  const spotHalftoneMaxScale = opts.spotHalftoneMaxScale ?? 0.98
  const spotHalftoneIntensityFloor = clamp01(
    opts.spotHalftoneIntensityFloor ?? 0
  )
  const gridRotationDeg = opts.gridRotationDeg ?? 0
  const applyGridRotSvg =
    !isText && Math.abs(gridRotationDeg) > 1e-6

  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches === true

  const textRowRevealMs =
    isText && opts.textEntranceRowReveal && !prefersReduced
      ? Math.max(
          450,
          Math.min(
            2200,
            opts.textEntranceRowRevealMs ??
              opts.textEntranceRollBandMs ??
              950
          )
        )
      : 0

  const textRollMs =
    isText && opts.textEntranceRollBand && textRowRevealMs <= 0 && !prefersReduced
      ? Math.max(450, Math.min(2200, opts.textEntranceRollBandMs ?? 950))
      : 0

  const exportElapsedMs = (opts.textExportElapsedSec ?? 0) * 1000
  const rowRevealProgress =
    !isText || textRowRevealMs <= 0
      ? 1
      : Math.min(1, exportElapsedMs / textRowRevealMs)
  const visibleRows =
    rowRevealProgress >= 1
      ? rows
      : Math.min(rows, Math.ceil(rowRevealProgress * rows - 1e-9))
  const rollProgress =
    !isText || textRollMs <= 0 ? 1 : Math.min(1, exportElapsedMs / textRollMs)
  const rollNoiseQ = Math.floor(exportElapsedMs / 42)
  const lead = rollProgress * (rows + ROLL_BAND_ROWS)

  const canScroll =
    isText &&
    Boolean(opts.scroll) &&
    !prefersReduced &&
    frame.stripCols > frame.cols

  const scrollSpeed = opts.scrollSpeed ?? 12
  let shift: number
  if (canScroll) {
    shift = Math.floor((opts.textExportElapsedSec ?? 0) * scrollSpeed)
  } else if (isText && frame.stripCols > frame.cols) {
    shift = Math.floor((frame.stripCols - frame.cols) / 2)
  } else {
    shift = 0
  }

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

  const nCells = rows * cols
  const edgeFade: number[] | null =
    opts.shape === 'circle'
      ? (() => {
          const arr: number[] = new Array(nCells)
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

  const appendOffShape = (gOff: string[], x: number, y: number, px: number, py: number) => {
    if (opts.pixelShape === 'circle') {
      gOff.push(
        `<ellipse cx="${px}" cy="${py}" rx="${dotRx}" ry="${dotRy}" fill="${offFill}"/>`
      )
    } else if (isText) {
      const cellX = pad + x * cellW
      const cellY = pad + y * cellH
      const cw = x < cols - 1 ? cellW : innerW - (cols - 1) * cellW
      const ch = y < rows - 1 ? cellH : innerH - (rows - 1) * cellH
      const pxX = cellX + gapPx / 2
      const pxY = cellY + gapPx / 2
      const pxW = Math.max(0.5, cw - gapPx)
      const pxH = Math.max(0.5, ch - gapPx)
      gOff.push(`<rect x="${pxX}" y="${pxY}" width="${pxW}" height="${pxH}" fill="${offFill}"/>`)
    } else {
      const x0 = px - dotS / 2
      const y0 = py - dotS / 2
      gOff.push(
        `<rect x="${x0}" y="${y0}" width="${dotS}" height="${dotS}" fill="${offFill}"/>`
      )
    }
  }

  const appendOnShape = (
    gOn: string[],
    x: number,
    y: number,
    px: number,
    py: number,
    fillAttr: string
  ) => {
    if (opts.pixelShape === 'circle') {
      gOn.push(
        `<ellipse cx="${px}" cy="${py}" rx="${dotRx}" ry="${dotRy}" ${fillAttr}/>`
      )
    } else if (isText) {
      const cellX = pad + x * cellW
      const cellY = pad + y * cellH
      const cw = x < cols - 1 ? cellW : innerW - (cols - 1) * cellW
      const ch = y < rows - 1 ? cellH : innerH - (rows - 1) * cellH
      const pxX = cellX + gapPx / 2
      const pxY = cellY + gapPx / 2
      const pxW = Math.max(0.5, cw - gapPx)
      const pxH = Math.max(0.5, ch - gapPx)
      gOn.push(`<rect x="${pxX}" y="${pxY}" width="${pxW}" height="${pxH}" ${fillAttr}/>`)
    } else {
      const x0 = px - dotS / 2
      const y0 = py - dotS / 2
      gOn.push(
        `<rect x="${x0}" y="${y0}" width="${dotS}" height="${dotS}" ${fillAttr}/>`
      )
    }
  }

  const uid = `dm${Math.random().toString(36).slice(2, 10)}`
  const idClip = `${uid}-clip`
  const idBg = `${uid}-bg`
  const matrixBgMode = opts.matrixBackgroundMode ?? 'gradient'

  let clipInner: string
  if (opts.shape === 'circle') {
    clipInner = `<ellipse cx="${cx}" cy="${cy}" rx="${radiusX}" ry="${radiusY}"/>`
  } else {
    const rw = w - 1
    const rh = h - 1
    const rr = Math.max(
      0,
      Math.min(opts.cornerRadius, Math.min(rw, rh) / 2)
    )
    clipInner = `<rect x="0.5" y="0.5" width="${rw}" height="${rh}" rx="${rr}" ry="${rr}"/>`
  }

  const rGrad = Math.max(radiusX, radiusY) * 1.2
  const solidBgRgb = parseCssColorToRgb(
    opts.matrixSolidBackgroundColor ?? '#000000'
  )
  const solidBgHex = rgbHex(solidBgRgb.r, solidBgRgb.g, solidBgRgb.b)

  const parts: string[] = []
  parts.push(`<?xml version="1.0" encoding="UTF-8"?>`)
  parts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="Dot matrix display">`
  )
  parts.push('<defs>')
  parts.push(`<clipPath id="${idClip}">${clipInner}</clipPath>`)
  if (matrixBgMode !== 'solid') {
    parts.push(
      `<radialGradient id="${idBg}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${rGrad}">`
    )
    parts.push('<stop offset="0%" stop-color="#0c0c0c"/>')
    parts.push('<stop offset="100%" stop-color="#050505"/>')
    parts.push('</radialGradient>')
  }
  parts.push('</defs>')

  parts.push(`<g clip-path="url(#${idClip})">`)
  parts.push(
    matrixBgMode === 'solid'
      ? `<rect x="0" y="0" width="${w}" height="${h}" fill="${solidBgHex}"/>`
      : `<rect x="0" y="0" width="${w}" height="${h}" fill="url(#${idBg})"/>`
  )

  if (applyGridRotSvg) {
    parts.push(
      `<g transform="rotate(${fmtNum(gridRotationDeg)} ${fmtNum(contentCx)} ${fmtNum(contentCy)})">`
    )
  }

  const gOff: string[] = []
  if (!hasRgb && !spotHalftone) {
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const ci = y * cols + x
        if (edgeFade && edgeFade[ci]! < 0) continue
        const px = pad + (x + 0.5) * cellW
        const py = pad + (y + 0.5) * cellH
        const sx = (x + shift) % strip
        const idx = y * strip + sx
        const rawPix = (frame.intensity[idx] ?? 0) / 255
        const tPix = textEntranceTPix(rawPix, x, y)
        if (tPix >= 0.01) continue
        appendOffShape(gOff, x, y, px, py)
      }
    }
  }
  if (gOff.length) {
    parts.push(`<g>${gOff.join('')}</g>`)
  }

  const gOn: string[] = []
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const ci = y * cols + x
      if (edgeFade && edgeFade[ci]! < 0) continue
      const px = pad + (x + 0.5) * cellW
      const py = pad + (y + 0.5) * cellH
      const sx = (x + shift) % strip
      const idx = y * strip + sx
      const rawPix = (frame.intensity[idx] ?? 0) / 255
      const tPix = textEntranceTPix(rawPix, x, y)
      if (!hasRgb && tPix < 0.001) continue
      const edgeF = edgeFade ? edgeFade[ci]! : 1

      if (spotHalftone) {
        if (tPix < spotHalftoneIntensityFloor) continue
        const rScale = spotHalftoneScaleFromIntensity(
          tPix,
          spotHalftoneSizeExponent,
          spotHalftoneMinScale,
          spotHalftoneMaxScale
        )
        if (rScale <= 0) continue
        const a = SPOT_HALFTONE_ON_A * (0.65 + 0.35 * edgeF)
        if (a < 0.02) continue
        if (opts.pixelShape === 'circle') {
          const rx = dotRx * rScale
          const ry = dotRy * rScale
          gOn.push(
            `<ellipse cx="${fmtNum(px)}" cy="${fmtNum(py)}" rx="${fmtNum(rx)}" ry="${fmtNum(ry)}" fill="${onFill}" fill-opacity="${fmtNum(a)}"/>`
          )
        } else {
          const side = dotS * rScale
          const x0 = px - side / 2
          const y0 = py - side / 2
          gOn.push(
            `<rect x="${fmtNum(x0)}" y="${fmtNum(y0)}" width="${fmtNum(side)}" height="${fmtNum(side)}" fill="${onFill}" fill-opacity="${fmtNum(a)}"/>`
          )
        }
        continue
      }

      const a = (OFF_A + (ON_A - OFF_A) * tPix) * (0.65 + 0.35 * edgeF)

      let fillAttr: string
      if (hasRgb) {
        const j = idx * 3
        const rr = frame.rgb![j]!
        const gg = frame.rgb![j + 1]!
        const bb = frame.rgb![j + 2]!
        fillAttr = `fill="rgb(${rr},${gg},${bb})" fill-opacity="${a}"`
      } else {
        fillAttr = `fill="${onFill}" fill-opacity="${a}"`
      }

      appendOnShape(gOn, x, y, px, py, fillAttr)
    }
  }
  if (gOn.length) {
    parts.push(`<g>${gOn.join('')}</g>`)
  }

  if (applyGridRotSvg) {
    parts.push('</g>')
  }

  parts.push('</g>')
  parts.push('</svg>')
  return parts.join('')
}

/** Статичная картинка в сетке (без скролла текста). */
export function buildStaticImageDotMatrixSvg(
  opts: StaticImageDotMatrixSvgOptions
): string {
  return buildDotMatrixFrameSvg({ ...opts, contentMode: 'image' })
}

export type DotMatrixAnimatedSvgLayoutOpts = Omit<
  StaticImageDotMatrixSvgOptions,
  'frame'
>

/**
 * Только группы пикселей (выкл/вкл) для режима image — без фона, clip и корневого svg.
 * Для наслоения кадров в анимированном SVG.
 */
export function buildDotMatrixImagePixelGroupsOnly(
  opts: StaticImageDotMatrixSvgOptions & {
    includeOffPixels?: boolean
    includeOnPixels?: boolean
    allOffPixels?: boolean
  }
): string {
  if (typeof document === 'undefined') return ''

  const w = opts.width ?? opts.size
  const h = opts.height ?? opts.size
  const rows = opts.rows
  const cols = opts.cols
  const padDefault = getDefaultContentPadding(w, h)
  const pad = Math.max(
    0,
    Math.min(opts.contentPadding ?? padDefault, Math.min(w, h) * 0.22)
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
  const gapPx = cellMin * GAP_RATIO
  const dotRx = Math.max(0.25, (cellW - gapPx) / 2)
  const dotRy = Math.max(0.25, (cellH - gapPx) / 2)
  const dotR = (cellMin - gapPx) / 2
  const dotS = dotR * 2

  const pixelRgb = parseCssColorToRgb(opts.pixelColor)
  const onFill = rgbHex(pixelRgb.r, pixelRgb.g, pixelRgb.b)
  const offFill = rgbHex(OFF_PIXEL_RGB.r, OFF_PIXEL_RGB.g, OFF_PIXEL_RGB.b)

  const frame = opts.frame
  const strip = frame.stripCols
  const hasRgb = Boolean(frame.rgb)
  const includeOffPixels = opts.includeOffPixels ?? true
  const includeOnPixels = opts.includeOnPixels ?? true
  const allOffPixels = opts.allOffPixels ?? false
  const shift = 0

  const rollBandTPix = (rawPix: number): number => rawPix

  const nCells = rows * cols
  const edgeFade: number[] | null =
    opts.shape === 'circle'
      ? (() => {
          const arr: number[] = new Array(nCells)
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

  const appendOffShape = (
    gOff: string[],
    _x: number,
    _y: number,
    px: number,
    py: number
  ) => {
    if (opts.pixelShape === 'circle') {
      gOff.push(
        `<ellipse cx="${fmtNum(px)}" cy="${fmtNum(py)}" rx="${fmtNum(dotRx)}" ry="${fmtNum(dotRy)}" fill="${offFill}"/>`
      )
    } else {
      const x0 = px - dotS / 2
      const y0 = py - dotS / 2
      gOff.push(
        `<rect x="${fmtNum(x0)}" y="${fmtNum(y0)}" width="${fmtNum(dotS)}" height="${fmtNum(dotS)}" fill="${offFill}"/>`
      )
    }
  }

  const appendOnShape = (
    gOn: string[],
    _x: number,
    _y: number,
    px: number,
    py: number,
    fillAttr: string
  ) => {
    if (opts.pixelShape === 'circle') {
      gOn.push(
        `<ellipse cx="${fmtNum(px)}" cy="${fmtNum(py)}" rx="${fmtNum(dotRx)}" ry="${fmtNum(dotRy)}" ${fillAttr}/>`
      )
    } else {
      const x0 = px - dotS / 2
      const y0 = py - dotS / 2
      gOn.push(
        `<rect x="${fmtNum(x0)}" y="${fmtNum(y0)}" width="${fmtNum(dotS)}" height="${fmtNum(dotS)}" ${fillAttr}/>`
      )
    }
  }

  const parts: string[] = []
  const gOff: string[] = []
  if (!hasRgb && includeOffPixels) {
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const ci = y * cols + x
        if (edgeFade && edgeFade[ci]! < 0) continue
        const px = pad + (x + 0.5) * cellW
        const py = pad + (y + 0.5) * cellH
        if (!allOffPixels) {
          const sx = (x + shift) % strip
          const idx = y * strip + sx
          const rawPix = (frame.intensity[idx] ?? 0) / 255
          const tPix = rollBandTPix(rawPix)
          if (tPix >= 0.01) continue
        }
        appendOffShape(gOff, x, y, px, py)
      }
    }
  }
  if (gOff.length) {
    parts.push(`<g>${gOff.join('')}</g>`)
  }

  const gOn: string[] = []
  if (includeOnPixels) {
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const ci = y * cols + x
        if (edgeFade && edgeFade[ci]! < 0) continue
        const px = pad + (x + 0.5) * cellW
        const py = pad + (y + 0.5) * cellH
        const sx = (x + shift) % strip
        const idx = y * strip + sx
        const rawPix = (frame.intensity[idx] ?? 0) / 255
        const tPix = rollBandTPix(rawPix)
        if (!hasRgb && tPix < 0.01) continue
        const edgeF = edgeFade ? edgeFade[ci]! : 1
        const a = (OFF_A + (ON_A - OFF_A) * tPix) * (0.65 + 0.35 * edgeF)

        let fillAttr: string
        if (hasRgb) {
          const j = idx * 3
          const rr = frame.rgb![j]!
          const gg = frame.rgb![j + 1]!
          const bb = frame.rgb![j + 2]!
          fillAttr = `fill="${rgbHex(rr, gg, bb)}" fill-opacity="${fmtNum(a)}"`
        } else {
          fillAttr = `fill="${onFill}" fill-opacity="${fmtNum(a)}"`
        }

        appendOnShape(gOn, x, y, px, py, fillAttr)
      }
    }
  }
  if (gOn.length) {
    parts.push(`<g>${gOn.join('')}</g>`)
  }

  return parts.join('')
}

function ellipsePathFragment(
  cx: number,
  cy: number,
  rx: number,
  ry: number
): string {
  const x0 = fmtNum(cx - rx)
  const x1 = fmtNum(cx + rx)
  const cyf = fmtNum(cy)
  const rxs = fmtNum(rx)
  const rys = fmtNum(ry)
  return `M${x0},${cyf}A${rxs},${rys} 0 1 0 ${x1},${cyf}A${rxs},${rys} 0 1 0 ${x0},${cyf}`
}

function rectPathFragment(x0: number, y0: number, dotS: number): string {
  const w = fmtNum(dotS)
  return `M${fmtNum(x0)},${fmtNum(y0)}h${w}v${w}h-${w}z`
}

function pushPathFrag(m: Map<string, string[]>, key: string, frag: string) {
  let arr = m.get(key)
  if (!arr) {
    arr = []
    m.set(key, arr)
  }
  arr.push(frag)
}

/**
 * Как buildDotMatrixImagePixelGroupsOnly, но точки одного fill/fill-opacity — в одном `<path>` (меньше узлов, выше FPS).
 */
export function buildDotMatrixImagePixelPathsOnly(
  opts: StaticImageDotMatrixSvgOptions & {
    includeOffPixels?: boolean
    includeOnPixels?: boolean
    allOffPixels?: boolean
    mapIntensityToDotRadius?: boolean
  }
): string {
  if (typeof document === 'undefined') return ''

  const w = opts.width ?? opts.size
  const h = opts.height ?? opts.size
  const rows = opts.rows
  const cols = opts.cols
  const padDefault = getDefaultContentPadding(w, h)
  const pad = Math.max(
    0,
    Math.min(opts.contentPadding ?? padDefault, Math.min(w, h) * 0.22)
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
  const gapRatioPaths = Math.max(
    0.04,
    Math.min(0.45, opts.pixelGapRatio ?? GAP_RATIO)
  )
  const gapPx = cellMin * gapRatioPaths
  const dotRx = Math.max(0.25, (cellW - gapPx) / 2)
  const dotRy = Math.max(0.25, (cellH - gapPx) / 2)
  const dotR = (cellMin - gapPx) / 2
  const dotS = dotR * 2

  const contentCxPaths = pad + innerW / 2
  const contentCyPaths = pad + innerH / 2
  const spotHalftoneSizeExponent = opts.spotHalftoneSizeExponent ?? 0.5
  const spotHalftoneMinScale = opts.spotHalftoneMinScale ?? 0.04
  const spotHalftoneMaxScale = opts.spotHalftoneMaxScale ?? 0.98
  const spotHalftoneIntensityFloor = clamp01(
    opts.spotHalftoneIntensityFloor ?? 0
  )
  const gridRotationDegPaths = opts.gridRotationDeg ?? 0

  const pixelRgb = parseCssColorToRgb(opts.pixelColor)
  const onFill = rgbHex(pixelRgb.r, pixelRgb.g, pixelRgb.b)
  const offFill = rgbHex(OFF_PIXEL_RGB.r, OFF_PIXEL_RGB.g, OFF_PIXEL_RGB.b)

  const frame = opts.frame
  const strip = frame.stripCols
  const hasRgb = Boolean(frame.rgb)
  const mapIntensityToDotRadius = Boolean(opts.mapIntensityToDotRadius)
  const spotHalftonePaths =
    mapIntensityToDotRadius &&
    !hasRgb &&
    (opts.pixelShape === 'circle' || opts.pixelShape === 'square')
  const includeOffPixels = opts.includeOffPixels ?? true
  const includeOnPixels = opts.includeOnPixels ?? true
  const allOffPixels = opts.allOffPixels ?? false
  const shift = 0

  const rollBandTPix = (rawPix: number): number => rawPix

  const nCells = rows * cols
  const edgeFade: number[] | null =
    opts.shape === 'circle'
      ? (() => {
          const arr: number[] = new Array(nCells)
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

  const offKey = `fill="${offFill}"`
  const offFrags: Map<string, string[]> = new Map()
  if (!hasRgb && includeOffPixels && !spotHalftonePaths) {
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const ci = y * cols + x
        if (edgeFade && edgeFade[ci]! < 0) continue
        const px = pad + (x + 0.5) * cellW
        const py = pad + (y + 0.5) * cellH
        if (!allOffPixels) {
          const sx = (x + shift) % strip
          const idx = y * strip + sx
          const rawPix = (frame.intensity[idx] ?? 0) / 255
          const tPix = rollBandTPix(rawPix)
          if (tPix >= 0.01) continue
        }
        const frag =
          opts.pixelShape === 'circle'
            ? ellipsePathFragment(px, py, dotRx, dotRy)
            : rectPathFragment(px - dotS / 2, py - dotS / 2, dotS)
        pushPathFrag(offFrags, offKey, frag)
      }
    }
  }

  const onFrags: Map<string, string[]> = new Map()
  const spotHalftoneSinglePaths: string[] = []
  if (includeOnPixels) {
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const ci = y * cols + x
        if (edgeFade && edgeFade[ci]! < 0) continue
        const px = pad + (x + 0.5) * cellW
        const py = pad + (y + 0.5) * cellH
        const sx = (x + shift) % strip
        const idx = y * strip + sx
        const rawPix = (frame.intensity[idx] ?? 0) / 255
        const tPix = rollBandTPix(rawPix)
        if (!hasRgb && tPix < 0.001) continue
        const edgeF = edgeFade ? edgeFade[ci]! : 1

        if (spotHalftonePaths) {
          if (tPix < spotHalftoneIntensityFloor) continue
          const rScale = spotHalftoneScaleFromIntensity(
            tPix,
            spotHalftoneSizeExponent,
            spotHalftoneMinScale,
            spotHalftoneMaxScale
          )
          if (rScale <= 0) continue
          const a = SPOT_HALFTONE_ON_A * (0.65 + 0.35 * edgeF)
          if (a < 0.02) continue
          if (opts.pixelShape === 'circle') {
            const rx = dotRx * rScale
            const ry = dotRy * rScale
            const d = ellipsePathFragment(px, py, rx, ry)
            spotHalftoneSinglePaths.push(
              `<path fill="${onFill}" fill-opacity="${fmtNum(a)}" d="${d}"/>`
            )
          } else {
            const side = dotS * rScale
            const d = rectPathFragment(px - side / 2, py - side / 2, side)
            spotHalftoneSinglePaths.push(
              `<path fill="${onFill}" fill-opacity="${fmtNum(a)}" d="${d}"/>`
            )
          }
          continue
        }

        const a = (OFF_A + (ON_A - OFF_A) * tPix) * (0.65 + 0.35 * edgeF)

        let pathKey: string
        if (hasRgb) {
          const j = idx * 3
          const rr = frame.rgb![j]!
          const gg = frame.rgb![j + 1]!
          const bb = frame.rgb![j + 2]!
          pathKey = `fill="${rgbHex(rr, gg, bb)}" fill-opacity="${fmtNum(a)}"`
        } else {
          pathKey = `fill="${onFill}" fill-opacity="${fmtNum(a)}"`
        }

        const frag =
          opts.pixelShape === 'circle'
            ? ellipsePathFragment(px, py, dotRx, dotRy)
            : rectPathFragment(px - dotS / 2, py - dotS / 2, dotS)
        pushPathFrag(onFrags, pathKey, frag)
      }
    }
  }

  const chunks: string[] = []
  if (offFrags.size) {
    const keys = [...offFrags.keys()].sort()
    for (const k of keys) {
      const ds = offFrags.get(k)!
      chunks.push(`<path ${k} d="${ds.join('')}"/>`)
    }
  }
  if (onFrags.size) {
    const keys = [...onFrags.keys()].sort()
    for (const k of keys) {
      const ds = onFrags.get(k)!
      chunks.push(`<path ${k} d="${ds.join('')}"/>`)
    }
  }
  if (spotHalftoneSinglePaths.length) {
    chunks.push(spotHalftoneSinglePaths.join(''))
  }
  let out = chunks.join('')
  if (Math.abs(gridRotationDegPaths) > 1e-6) {
    out = `<g transform="rotate(${fmtNum(gridRotationDegPaths)} ${fmtNum(contentCxPaths)} ${fmtNum(contentCyPaths)})">${out}</g>`
  }
  return out
}
