import {
  buildDotMatrixImagePixelPathsOnly,
  type DotMatrixAnimatedSvgLayoutOpts,
} from './frameToSvg'
import type { Frame } from './types'
import { parseCssColorToRgb } from './utils'

function rgbToHex(r: number, g: number, b: number): string {
  const to2 = (n: number) => n.toString(16).padStart(2, '0')
  return `#${to2(r)}${to2(g)}${to2(b)}`
}

export type PixelAnimationSvgExportParams = DotMatrixAnimatedSvgLayoutOpts & {
  gifFps?: number
}

const MAX_SVG_ANIMATION_FRAMES = 220

function keyT(num: number, den: number): string {
  if (den <= 0) return '0'
  const x = num / den
  if (x <= 0) return '0'
  if (x >= 1) return '1'
  return x.toFixed(10).replace(/0+$/, '').replace(/\.$/, '')
}

function smilOpacityAnimate(k: number, n: number, totalSec: number): string {
  if (n <= 1) return ''
  const dur = Number.isFinite(totalSec) && totalSec > 0 ? totalSec : 1
  if (k === 0) {
    const t1 = keyT(1, n)
    return `<animate attributeName="opacity" calcMode="discrete" repeatCount="indefinite" dur="${dur}s" keyTimes="0;${t1};1" values="1;0;0"/>`
  }
  if (k === n - 1) {
    const t0 = keyT(n - 1, n)
    return `<animate attributeName="opacity" calcMode="discrete" repeatCount="indefinite" dur="${dur}s" keyTimes="0;${t0};1" values="0;1;1"/>`
  }
  const t0 = keyT(k, n)
  const t1 = keyT(k + 1, n)
  return `<animate attributeName="opacity" calcMode="discrete" repeatCount="indefinite" dur="${dur}s" keyTimes="0;${t0};${t1};1" values="0;1;0;0"/>`
}

function frameFingerprint(frame: Frame): number {
  let h = 2166136261 >>> 0
  const intensity = frame.intensity
  for (let i = 0; i < intensity.length; i++) {
    h ^= intensity[i]!
    h = Math.imul(h, 16777619)
  }
  if (frame.rgb) {
    const rgb = frame.rgb
    for (let i = 0; i < rgb.length; i++) {
      h ^= rgb[i]!
      h = Math.imul(h, 16777619)
    }
  }
  return h >>> 0
}

function compactFrames(frames: Frame[], maxFrames = MAX_SVG_ANIMATION_FRAMES): Frame[] {
  if (frames.length <= 1) return frames

  const deduped: Frame[] = []
  let prevFp = -1
  for (const frame of frames) {
    const fp = frameFingerprint(frame)
    if (fp !== prevFp) deduped.push(frame)
    prevFp = fp
  }
  if (deduped.length <= maxFrames) return deduped

  const sampled: Frame[] = []
  for (let i = 0; i < maxFrames; i++) {
    const idx = Math.round((i * (deduped.length - 1)) / (maxFrames - 1))
    sampled.push(deduped[idx]!)
  }
  return sampled
}

/**
 * Вектор: «выкл» — статичные path; «вкл» по кадру — path, слитые по цвету/opacity.
 * Смена кадров — SMIL discrete (без мерцания от CSS linear между keyframes).
 */
export function buildAnimatedDotMatrixSvg(
  frames: Frame[],
  params: PixelAnimationSvgExportParams
): string | null {
  if (typeof document === 'undefined') return ''
  if (frames.length === 0) return null

  const {
    gifFps = 15,
    size,
    width: wIn,
    height: hIn,
    shape,
    cornerRadius,
    ...restLayout
  } = params
  const w = wIn ?? size
  const h = hIn ?? size
  const fps = Math.max(1, Math.min(60, gifFps))
  const compacted = compactFrames(frames)
  const n = compacted.length
  const totalSec = n / fps

  const uid = `dm${Math.random().toString(36).slice(2, 9)}`
  const idClip = `${uid}-clip`
  const idBg = `${uid}-bg`

  const cx = w / 2
  const cy = h / 2
  const radiusX = w * 0.49
  const radiusY = h * 0.49
  const rGrad = Math.max(radiusX, radiusY) * 1.2

  let clipInner: string
  if (shape === 'circle') {
    clipInner = `<ellipse cx="${cx}" cy="${cy}" rx="${radiusX}" ry="${radiusY}"/>`
  } else {
    const rw = w - 1
    const rh = h - 1
    const rr = Math.max(0, Math.min(cornerRadius, Math.min(rw, rh) / 2))
    clipInner = `<rect x="0.5" y="0.5" width="${rw}" height="${rh}" rx="${rr}" ry="${rr}"/>`
  }

  const layoutBase: DotMatrixAnimatedSvgLayoutOpts = {
    size,
    width: wIn,
    height: hIn,
    shape,
    cornerRadius,
    ...restLayout,
  }

  const mapR = Boolean(params.mapIntensityToDotRadius)
  const matrixBgMode = params.matrixBackgroundMode ?? 'gradient'
  const solidRgb = parseCssColorToRgb(
    params.matrixSolidBackgroundColor ?? '#000000'
  )
  const solidBgHex = rgbToHex(solidRgb.r, solidRgb.g, solidRgb.b)

  const staticPaths = buildDotMatrixImagePixelPathsOnly({
    ...layoutBase,
    mapIntensityToDotRadius: mapR,
    frame: compacted[0]!,
    includeOffPixels: !mapR,
    includeOnPixels: false,
    allOffPixels: !mapR,
  })

  const parts: string[] = []
  parts.push(`<?xml version="1.0" encoding="UTF-8"?>`)
  parts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="Dot matrix animation">`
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
  if (staticPaths) parts.push(`<g>${staticPaths}</g>`)

  for (let k = 0; k < n; k++) {
    const inner = buildDotMatrixImagePixelPathsOnly({
      ...layoutBase,
      mapIntensityToDotRadius: mapR,
      frame: compacted[k]!,
      includeOffPixels: false,
      includeOnPixels: true,
    })
    if (n === 1) {
      parts.push(`<g>${inner}</g>`)
    } else {
      const anim = smilOpacityAnimate(k, n, totalSec)
      parts.push(`<g opacity="0">${anim}${inner}</g>`)
    }
  }
  parts.push('</g>')
  parts.push('</svg>')
  return parts.join('')
}
