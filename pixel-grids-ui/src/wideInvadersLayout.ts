/**
 * Вертикальная разметка PixelInvaders: высота сетки, фазы корабля, «полосы» инвейдеров.
 */

import { BLASTER_HEIGHT } from './constants'

/** Номинальная высота полосы спрайтов (корабль / инвейдер) для центрирования в сетке. */
export const SPRITE_BAND_ROWS = 8

export const DEFAULT_WIDE_ROWS = 16
export const MIN_WIDE_ROWS = 8
export const MAX_WIDE_ROWS = 16

/** Допустимая высота сетки PixelInvaders в строках (см. `MAX_WIDE_ROWS`). */
export type InvadersWideRows =
  | 8
  | 9
  | 10
  | 11
  | 12
  | 13
  | 14
  | 15
  | 16

/**
 * Эталонная высота сетки для отступа корабля от краёв (строки сетки).
 * При `wideRows === 16` корабль не заходит в верхние/нижние `SPACESHIP_EDGE_INSET_ROWS_AT_REFERENCE` строк.
 */
export const SPACESHIP_EDGE_INSET_ROWS_REFERENCE = 16
export const SPACESHIP_EDGE_INSET_ROWS_AT_REFERENCE = 2

export function spaceshipEdgeInsetRows(wideRows: number): number {
  return Math.max(
    0,
    Math.round(
      (SPACESHIP_EDGE_INSET_ROWS_AT_REFERENCE * wideRows) /
        SPACESHIP_EDGE_INSET_ROWS_REFERENCE
    )
  )
}

export const DEFAULT_INVADER_LANE_COUNT = 3
export const MIN_INVADER_LANE_COUNT = 1
export const MAX_INVADER_LANE_COUNT = 12

export function clampWideRows(wideRows: number): InvadersWideRows {
  const n = Math.max(
    MIN_WIDE_ROWS,
    Math.min(MAX_WIDE_ROWS, Math.round(wideRows))
  )
  return n as InvadersWideRows
}

export function clampInvaderLaneCount(laneCount: number): number {
  return Math.max(
    MIN_INVADER_LANE_COUNT,
    Math.min(MAX_INVADER_LANE_COUNT, Math.round(laneCount))
  )
}

export function computeVertOffset(wideRows: number): number {
  return Math.floor((wideRows - SPRITE_BAND_ROWS) / 2)
}

export function computeBlasterBaseRow(vertOffset: number): number {
  return vertOffset + Math.floor((SPRITE_BAND_ROWS - BLASTER_HEIGHT) / 2)
}

/** Мин./макс. строка спрайта в 0-based индексах (как в `getWideGridPixelData`). */
export function getSpriteRowBounds01(
  filled: readonly [number, number][]
): { minR0: number; maxR0: number } {
  let minR = Infinity
  let maxR = -Infinity
  for (const [, row1] of filled) {
    const r0 = row1 - 1
    minR = Math.min(minR, r0)
    maxR = Math.max(maxR, r0)
  }
  if (!Number.isFinite(minR)) return { minR0: 0, maxR0: 0 }
  return { minR0: minR, maxR0: maxR }
}

function verticalOffsetBounds(
  wideRows: number,
  vertOffset: number,
  invaderExtraOffset: number,
  minR0: number,
  maxR0: number
): { low: number; high: number } {
  const low = -(vertOffset + invaderExtraOffset + minR0)
  const high = wideRows - 1 - vertOffset - invaderExtraOffset - maxR0
  return { low, high }
}

/**
 * Смещения по строкам для фаз анимации корабля: вверх до верхней границы сетки, затем вниз (пинг-понг).
 */
export function buildSpaceshipRowOffsets(
  wideRows: number,
  spaceshipFilled: readonly [number, number][],
  vertOffset: number
): number[] {
  if (spaceshipFilled.length === 0) return [0]
  const { minR0, maxR0 } = getSpriteRowBounds01(spaceshipFilled)
  const { low, high } = verticalOffsetBounds(
    wideRows,
    vertOffset,
    0,
    minR0,
    maxR0
  )
  const inset = spaceshipEdgeInsetRows(wideRows)
  let lowUse = low + inset
  let highUse = high - inset
  if (highUse <= lowUse) {
    lowUse = low
    highUse = high
  }
  if (highUse <= lowUse) {
    return [Math.round((lowUse + highUse) / 2)]
  }
  const halfLen = 8
  const up: number[] = []
  for (let i = 0; i < halfLen; i++) {
    const t = halfLen <= 1 ? 0 : i / (halfLen - 1)
    up.push(Math.round(lowUse + (highUse - lowUse) * t))
  }
  const out = [...up]
  for (let i = halfLen - 2; i >= 1; i--) {
    out.push(up[i]!)
  }
  return out
}

/**
 * Равномерно распределённые вертикальные смещения для «полос» змейки инвейдеров.
 * Крайние полосы сжаты к центру на `spaceshipEdgeInsetRows(wideRows)` — как у корабля (2 строки при высоте 16).
 */
export function buildInvaderLaneRowOffsets(
  wideRows: number,
  laneCount: number,
  invaderAliveFilled: readonly [number, number][],
  vertOffset: number,
  invaderExtraOffset: number
): number[] {
  const K = clampInvaderLaneCount(laneCount)
  const { minR0, maxR0 } = getSpriteRowBounds01(invaderAliveFilled)
  const { low, high } = verticalOffsetBounds(
    wideRows,
    vertOffset,
    invaderExtraOffset,
    minR0,
    maxR0
  )
  if (high <= low) {
    return [Math.round((low + high) / 2)]
  }
  const inset = spaceshipEdgeInsetRows(wideRows)
  let lowUse = low + inset
  let highUse = high - inset
  if (highUse <= lowUse) {
    lowUse = low
    highUse = high
  }
  if (highUse <= lowUse) {
    return [Math.round((lowUse + highUse) / 2)]
  }
  if (K <= 1) {
    return [Math.round((lowUse + highUse) / 2)]
  }
  const lanes: number[] = []
  for (let k = 0; k < K; k++) {
    const t = k / (K - 1)
    lanes.push(Math.round(lowUse + (highUse - lowUse) * t))
  }
  return lanes
}

/**
 * Индексы полосы для id: 0..K-1..0 (как прежняя змейка на 3 уровнях при K=3).
 */
export function buildInvaderPhasePattern(laneCount: number): number[] {
  const K = clampInvaderLaneCount(laneCount)
  if (K <= 1) return [0]
  const pat: number[] = []
  for (let i = 0; i < K; i++) pat.push(i)
  for (let i = K - 2; i >= 1; i--) pat.push(i)
  return pat
}

export function makeInvaderRowOffsetGetter(
  laneOffsets: readonly number[],
  phasePattern: readonly number[]
): (id: number) => number {
  if (phasePattern.length === 0 || laneOffsets.length === 0) {
    return () => 0
  }
  return (id: number) => {
    const laneIdx = phasePattern[id % phasePattern.length]!
    const safeIdx = Math.min(laneIdx, laneOffsets.length - 1)
    return laneOffsets[safeIdx] ?? 0
  }
}
