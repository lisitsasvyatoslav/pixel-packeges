export function clamp01(n: number) {
  return Math.min(1, Math.max(0, n))
}

/**
 * Масштаб пятна spot-halftone: яркость tPix ∈ [0,1], r = t^exponent * maxScale.
 * Возвращает 0, если ниже minScale (ячейку не рисуем как «вкл»).
 */
export function spotHalftoneScaleFromIntensity(
  tPix: number,
  exponent: number,
  minScale: number,
  maxScale: number
): number {
  const t = clamp01(tPix)
  const exp = Math.max(0.08, Math.min(4, exponent))
  const maxS = Math.max(
    Math.max(0, minScale) + 1e-5,
    Math.min(1, maxScale)
  )
  const minS = Math.max(0, Math.min(minScale, maxS - 1e-5))
  const r = Math.pow(t, exp) * maxS
  return r < minS ? 0 : r
}

export function getDefaultContentPadding(w: number, h: number): number {
  return Math.round(Math.min(w, h) * 0.04)
}

export type Rgb = { r: number; g: number; b: number }

export function parseCssColorToRgb(color: string): Rgb {
  if (typeof document === 'undefined') return { r: 255, g: 255, b: 255 }

  const c = document.createElement('canvas')
  c.width = 1
  c.height = 1
  const ctx = c.getContext('2d')
  if (!ctx) return { r: 255, g: 255, b: 255 }

  ctx.fillStyle = '#ffffff'
  ctx.fillStyle = color
  const v = String(ctx.fillStyle).trim()

  if (v.startsWith('#')) {
    const hex = v.slice(1)
    if (hex.length === 3) {
      const r = Number.parseInt(hex[0] + hex[0], 16)
      const g = Number.parseInt(hex[1] + hex[1], 16)
      const b = Number.parseInt(hex[2] + hex[2], 16)
      return { r, g, b }
    }
    if (hex.length === 6) {
      const r = Number.parseInt(hex.slice(0, 2), 16)
      const g = Number.parseInt(hex.slice(2, 4), 16)
      const b = Number.parseInt(hex.slice(4, 6), 16)
      return { r, g, b }
    }
  }

  const m = v.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i)
  if (m) {
    const r = Math.round(Number(m[1]))
    const g = Math.round(Number(m[2]))
    const b = Math.round(Number(m[3]))
    return {
      r: Math.min(255, Math.max(0, r)),
      g: Math.min(255, Math.max(0, g)),
      b: Math.min(255, Math.max(0, b)),
    }
  }

  return { r: 255, g: 255, b: 255 }
}
