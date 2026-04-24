/**
 * Данные спрайтов (координаты пикселей) и функции построения массивов пикселей для сеток.
 * Координаты [col, row] в формате 1-based.
 */

import type { WideInvader } from './types'
import {
  COLS,
  ROWS,
  COLS_GRID8,
  ROWS_GRID8,
  WIDE_SPACESHIP_COL_OFFSET,
  WIDE_INVADER_ROW_OFFSET,
} from './constants'

/** Пиксели бластера относительно левого верхнего угла (col, row). */
export const BLASTER_PIXELS: [number, number][] = [
  [0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1],
]

/** Залитые пиксели для 1–8 сеток. Координаты [col, row] 1-based. */
export const GRID1_FILLED: [number, number][] = [
  [1, 3], [1, 6], [2, 3], [2, 6], [3, 2], [3, 3], [3, 4], [3, 5], [3, 6], [3, 7],
  [4, 1], [4, 2], [4, 3], [4, 4], [4, 5], [4, 6], [4, 7], [4, 8],
  [5, 1], [5, 2], [5, 3], [5, 4], [5, 5], [5, 6], [5, 7], [5, 8],
  [6, 3], [6, 4], [6, 5], [6, 6], [7, 4], [7, 5], [8, 4], [8, 5],
]

/** Корабль 6×6 на широкой сетке; координаты [col, row] 1-based внутри 6×6. */
export const SPACESHIP_6X6_FILLED: [number, number][] = [
  [1, 2],
  [1, 5],
  [2, 2],
  [2, 3],
  [2, 4],
  [2, 5],
  [3, 1],
  [3, 2],
  [3, 3],
  [3, 4],
  [3, 5],
  [3, 6],
  [4, 1],
  [4, 2],
  [4, 3],
  [4, 4],
  [4, 5],
  [4, 6],
  [5, 3],
  [5, 4],
  [6, 3],
  [6, 4],
]

export const GRID2_FILLED: [number, number][] = [
  [4, 4], [4, 5], [5, 4], [5, 5], [6, 4], [6, 5],
]

export const GRID3_FILLED: [number, number][] = [
  [1, 1], [1, 4], [2, 2], [2, 3], [2, 4], [2, 6], [3, 2], [3, 4], [3, 5], [3, 6],
  [4, 1], [4, 2], [4, 3], [4, 4], [4, 5], [5, 1], [5, 2], [5, 3], [5, 4], [5, 5],
  [6, 2], [6, 4], [6, 5], [6, 6], [7, 2], [7, 3], [7, 4], [7, 6], [8, 1], [8, 4],
]

/** Живой инвейдер, до 7 колонок; координаты [col, row] 1-based. Взрыв по-прежнему GRID4/GRID5. */
export const INVADER_7COL_FILLED: [number, number][] = [
  [1, 1],
  [1, 4],
  [2, 2],
  [2, 3],
  [2, 4],
  [2, 6],
  [3, 2],
  [3, 4],
  [3, 5],
  [3, 6],
  [4, 1],
  [4, 2],
  [4, 3],
  [4, 4],
  [4, 5],
  [5, 2],
  [5, 4],
  [5, 5],
  [5, 6],
  [6, 2],
  [6, 3],
  [6, 4],
  [6, 6],
  [7, 1],
  [7, 4],
]

export const GRID4_FILLED: [number, number][] = [
  [3, 3], [3, 6], [4, 4], [4, 5], [5, 4], [5, 5], [6, 3], [6, 6],
]

export const GRID5_FILLED: [number, number][] = [
  [4, 4], [4, 5], [5, 4], [5, 5],
]

export const GRID7_FILLED: [number, number][] = [
  [2, 2], [2, 7], [3, 3], [3, 4], [3, 5], [3, 6], [4, 4], [4, 5],
  [5, 3], [5, 4], [5, 5], [5, 6], [6, 2], [6, 3], [6, 4], [6, 5], [6, 6], [6, 7],
  [7, 4], [7, 5],
]

export const GRID8_FILLED: [number, number][] = [
  [1, 1], [1, 8], [2, 1], [2, 2], [2, 7], [2, 8], [3, 3], [3, 4], [3, 5], [3, 6],
  [4, 2], [4, 3], [4, 4], [4, 5], [4, 6], [4, 7], [5, 2], [5, 3], [5, 4], [5, 5], [5, 6], [5, 7],
  [6, 2], [6, 4], [6, 5], [6, 7], [7, 2], [7, 3], [7, 4], [7, 5], [7, 6], [7, 7],
  [8, 3], [8, 4], [8, 5], [8, 6], [9, 4], [9, 5],
]

function fillGridFromCoords(
  cols: number,
  rows: number,
  filled: [number, number][],
  color: string
): (string | null)[] {
  const out = new Array<string | null>(rows * cols).fill(null)
  for (const [col1, row1] of filled) {
    const col = col1 - 1
    const row = row1 - 1
    if (row >= 0 && row < rows && col >= 0 && col < cols) {
      out[row * cols + col] = color
    }
  }
  return out
}

export function getGrid1PixelData(color: string): (string | null)[] {
  return fillGridFromCoords(COLS, ROWS, GRID1_FILLED, color)
}

export function getGrid2PixelData(color: string): (string | null)[] {
  return fillGridFromCoords(COLS, ROWS, GRID2_FILLED, color)
}

export function getGrid3PixelData(color: string): (string | null)[] {
  return fillGridFromCoords(COLS, ROWS, GRID3_FILLED, color)
}

export function getGrid4PixelData(color: string): (string | null)[] {
  return fillGridFromCoords(COLS, ROWS, GRID4_FILLED, color)
}

export function getGrid5PixelData(color: string): (string | null)[] {
  return fillGridFromCoords(COLS, ROWS, GRID5_FILLED, color)
}

export function getGrid7PixelData(color: string): (string | null)[] {
  return fillGridFromCoords(COLS, ROWS, GRID7_FILLED, color)
}

export function getGrid8PixelData(color: string): (string | null)[] {
  return fillGridFromCoords(COLS_GRID8, ROWS_GRID8, GRID8_FILLED, color)
}

/**
 * Строит массив пикселей для широкой сетки: корабль слева, invaders справа, бластер.
 * @param wideCols — число колонок по горизонтали (по умолчанию 127).
 * @param wideRows — число строк по вертикали.
 * @param vertOffset — базовый сдвиг для 8-строчной полосы спрайтов.
 * @param blasterBaseRow — базовая строка бластера (без `blasterRowOffset`).
 * @param getInvaderRowOffset — доп. сдвиг по строке для инвейдера по `id`.
 * @param target — при длине wideCols*wideRows буфер переиспользуется (без новой аллокации).
 */
export function getWideGridPixelData(
  color: string,
  spaceshipFilled: readonly [number, number][],
  grid3Filled: readonly [number, number][],
  grid4Filled: readonly [number, number][],
  grid5Filled: readonly [number, number][],
  blasterCol: number | null,
  invaders: WideInvader[],
  spaceshipRowOffset: number,
  blasterRowOffset: number,
  wideCols: number,
  wideRows: number,
  vertOffset: number,
  blasterBaseRow: number,
  getInvaderRowOffset: (id: number) => number,
  target?: (string | null)[]
): (string | null)[] {
  const len = wideCols * wideRows
  const out =
    target && target.length === len ? target : new Array<string | null>(len)
  out.fill(null)

  for (const [col1, row1] of spaceshipFilled) {
    const col = (col1 - 1) + WIDE_SPACESHIP_COL_OFFSET
    const row = (row1 - 1) + vertOffset + spaceshipRowOffset
    if (row >= 0 && row < wideRows && col >= 0 && col < wideCols) {
      out[row * wideCols + col] = color
    }
  }

  invaders.forEach((inv) => {
    const rowOff = getInvaderRowOffset(inv.id)
    const invaderFilled =
      inv.state === 'alive'
        ? grid3Filled
        : inv.state === 'exploding4'
          ? grid4Filled
          : grid5Filled
    for (const [col1, row1] of invaderFilled) {
      const col = inv.col + (col1 - 1)
      const row =
        (row1 - 1) + vertOffset + WIDE_INVADER_ROW_OFFSET + rowOff
      if (row >= 0 && row < wideRows && col >= 0 && col < wideCols) {
        out[row * wideCols + col] = color
      }
    }
  })

  if (blasterCol !== null) {
    for (const [dx, dy] of BLASTER_PIXELS) {
      const col = blasterCol + dx
      const row = blasterBaseRow + blasterRowOffset + dy
      if (row >= 0 && row < wideRows && col >= 0 && col < wideCols) {
        out[row * wideCols + col] = color
      }
    }
  }

  return out
}
