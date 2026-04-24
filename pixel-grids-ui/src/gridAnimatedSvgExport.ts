import { BG, PIXEL_OFF } from './constants'
import {
  buildGridPathsForIndices,
  buildGridPathsInner,
  ellipseGlyphPathD,
  escSvgAttr,
  fmtPathNum,
  gridLayoutMetrics,
  type PixelGridExportSnapshot,
} from './gridExportCore'

const MAX_SVG_ANIMATION_FRAMES = 220
/** Один контур точки в `<defs>` для всех `<use>`. */
const DOT_GLYPH_ID = 'pgDotG'
/** Уникальный шаблон SMIL (одинаковые values + стартовый fill) → короткий id в defs. */
const PAT_ID_PREFIX = 'v'

function keyT(num: number, den: number): string {
  if (den <= 0) return '0'
  const x = num / den
  if (x <= 0) return '0'
  if (x >= 1) return '1'
  return x.toFixed(6).replace(/0+$/, '').replace(/\.$/, '')
}

/** keyTimes для SMIL discrete fill: длины сегментов как у прежних opacity-слоёв (cum / W). */
function fmtFillKeyTimes(cum: readonly number[], W: number): string {
  const n = cum.length - 1
  const parts: string[] = ['0']
  for (let k = 1; k <= n; k++) {
    parts.push(k === n ? '1' : keyT(cum[k]!, W))
  }
  return parts.join(';')
}

type VaryBucket = {
  fill0: string
  valuesStr: string
  positions: { px: string; py: string }[]
}

/**
 * Меняющиеся ячейки: контур в defs; ячейки с одинаковой траекторией fill — один `<g>`+`<animate>` в defs,
 * снаружи только короткие `<use href="#vN" transform="translate(...)"/>`.
 */
function buildVaryingCellsFillAnimateSvg(
  varying: readonly number[],
  snapshots: PixelGridExportSnapshot[],
  cols: number,
  rows: number,
  cellSize: number,
  cum: readonly number[],
  totalSec: number
): string {
  const { cellW, cellH, dotRx, dotRy } = gridLayoutMetrics(
    cols,
    rows,
    cellSize
  )
  const Wtot = cum[cum.length - 1]!
  const keyTimesStr = fmtFillKeyTimes(cum, Wtot)
  const dur = Number.isFinite(totalSec) && totalSec > 0 ? totalSec : 1
  const dGlyph = ellipseGlyphPathD(dotRx, dotRy)
  const nSnap = snapshots.length

  const animFixed = `attributeName="fill" attributeType="CSS" calcMode="discrete" repeatCount="indefinite" dur="${dur}s" keyTimes="${keyTimesStr}"`

  const byKey = new Map<string, VaryBucket>()
  for (const i of varying) {
    const row = Math.floor(i / cols)
    const col = i % cols
    const px = fmtPathNum((col + 0.5) * cellW)
    const py = fmtPathNum((row + 0.5) * cellH)
    const valueParts: string[] = []
    for (let k = 0; k < nSnap; k++) {
      valueParts.push(escSvgAttr(normColor(snapshots[k]!.pixelData[i])))
    }
    valueParts.push(valueParts[nSnap - 1]!)
    const valuesStr = valueParts.join(';')
    const fill0 = valueParts[0]!
    const key = `${fill0}\t${valuesStr}`
    let b = byKey.get(key)
    if (!b) {
      b = { fill0, valuesStr, positions: [] }
      byKey.set(key, b)
    }
    b.positions.push({ px, py })
  }

  const buckets = [...byKey.values()]
  const defsParts: string[] = [
    `<defs><path id="${DOT_GLYPH_ID}" d="${dGlyph}"/>`,
  ]
  const instParts: string[] = []
  for (let bi = 0; bi < buckets.length; bi++) {
    const b = buckets[bi]!
    const vid = `${PAT_ID_PREFIX}${bi}`
    defsParts.push(
      `<g id="${vid}"><use href="#${DOT_GLYPH_ID}" fill="${b.fill0}"><animate ${animFixed} values="${b.valuesStr}"/></use></g>`
    )
    for (const { px, py } of b.positions) {
      instParts.push(`<use href="#${vid}" transform="translate(${px},${py})"/>`)
    }
  }
  defsParts.push(`</defs>`)
  return defsParts.join('') + instParts.join('')
}

function compactFrames(
  frames: PixelGridExportSnapshot[],
  maxFrames = MAX_SVG_ANIMATION_FRAMES
): PixelGridExportSnapshot[] {
  if (frames.length <= 1) return frames
  if (frames.length <= maxFrames) return frames

  const sampled: PixelGridExportSnapshot[] = []
  for (let i = 0; i < maxFrames; i++) {
    const idx = Math.round((i * (frames.length - 1)) / (maxFrames - 1))
    sampled.push(frames[idx]!)
  }
  return sampled
}

function normColor(c: string | null | undefined): string {
  return c ?? PIXEL_OFF
}

function snapshotsEqual(a: PixelGridExportSnapshot, b: PixelGridExportSnapshot): boolean {
  if (a.cols !== b.cols || a.rows !== b.rows || a.cellSize !== b.cellSize) return false
  const pa = a.pixelData
  const pb = b.pixelData
  if (pa.length !== pb.length) return false
  for (let i = 0; i < pa.length; i++) {
    if (normColor(pa[i]) !== normColor(pb[i])) return false
  }
  return true
}

/**
 * Подряд одинаковые кадры (часто при съёмке по rAF быстрее тика игры) — один слой + вес.
 * Общее время цикла: sum(weight) * delayMs (как у исходной ленты).
 */
function mergeConsecutiveDuplicates(
  frames: PixelGridExportSnapshot[]
): { snapshot: PixelGridExportSnapshot; weight: number }[] {
  const out: { snapshot: PixelGridExportSnapshot; weight: number }[] = []
  for (const f of frames) {
    const last = out[out.length - 1]
    if (last && snapshotsEqual(last.snapshot, f)) {
      last.weight++
    } else {
      out.push({ snapshot: f, weight: 1 })
    }
  }
  return out
}

function buildCumulativeWeights(
  weighted: readonly { weight: number }[]
): number[] {
  const cum = new Array<number>(weighted.length + 1)
  cum[0] = 0
  for (let i = 0; i < weighted.length; i++) {
    cum[i + 1] = cum[i]! + weighted[i]!.weight
  }
  return cum
}

/** Ячейки, цвет которых менялся между уникальными кадрами (сравнение с первым уникальным). */
function varyingCellIndices(frames: PixelGridExportSnapshot[]): number[] {
  if (frames.length === 0) return []
  const { cols, rows } = frames[0]!
  const total = cols * rows
  const out: number[] = []
  for (let i = 0; i < total; i++) {
    const v0 = normColor(frames[0]!.pixelData[i])
    let varies = false
    for (let f = 1; f < frames.length; f++) {
      if (normColor(frames[f]!.pixelData[i]) !== v0) {
        varies = true
        break
      }
    }
    if (varies) out.push(i)
  }
  return out
}

function staticCellIndices(totalCells: number, varying: readonly number[]): Uint32Array {
  if (varying.length === 0) {
    const a = new Uint32Array(totalCells)
    for (let i = 0; i < totalCells; i++) a[i] = i
    return a
  }
  const mark = new Uint8Array(totalCells)
  for (let j = 0; j < varying.length; j++) {
    const i = varying[j]!
    if (i >= 0 && i < totalCells) mark[i] = 1
  }
  let cnt = 0
  for (let i = 0; i < totalCells; i++) {
    if (!mark[i]) cnt++
  }
  const a = new Uint32Array(cnt)
  let w = 0
  for (let i = 0; i < totalCells; i++) {
    if (!mark[i]) a[w++] = i
  }
  return a
}

/**
 * Статичный слой (ячейки без изменений относительно 1-го уникального кадра) +
 * меняющиеся ячейки: SMIL animate fill по тому же расписанию, что и раньше opacity-слои.
 */
export function buildAnimatedGridSvg(
  frames: PixelGridExportSnapshot[],
  frameDelayMs: number
): string | null {
  if (typeof document === 'undefined') return ''
  if (frames.length === 0) return null

  const compacted = compactFrames(frames)
  const weighted = mergeConsecutiveDuplicates(compacted)
  const first = weighted[0]!.snapshot
  const { w, h } = gridLayoutMetrics(first.cols, first.rows, first.cellSize)
  const n = weighted.length
  const cum = buildCumulativeWeights(weighted)
  const W = cum[n]!
  const d = Math.max(16, frameDelayMs)
  const totalSec = (W * d) / 1000

  const parts: string[] = []
  parts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="Grid">`
  )
  parts.push(`<rect width="100%" height="100%" fill="${BG}"/>`)

  if (n === 1) {
    parts.push(`<g>${buildGridPathsInner(weighted[0]!.snapshot)}</g>`)
    parts.push(`</svg>`)
    return parts.join('')
  }

  const uniqueSnapshots = weighted.map((x) => x.snapshot)
  const varying = varyingCellIndices(uniqueSnapshots)
  const totalCells = first.cols * first.rows

  if (varying.length === 0) {
    parts.push(`<g>${buildGridPathsInner(first)}</g>`)
    parts.push(`</svg>`)
    return parts.join('')
  }

  const staticIdx = staticCellIndices(totalCells, varying)
  const staticPaths = buildGridPathsForIndices(first, staticIdx)
  if (staticPaths) parts.push(`<g>${staticPaths}</g>`)

  parts.push(
    buildVaryingCellsFillAnimateSvg(
      varying,
      uniqueSnapshots,
      first.cols,
      first.rows,
      first.cellSize,
      cum,
      totalSec
    )
  )

  parts.push(`</svg>`)
  return parts.join('')
}
