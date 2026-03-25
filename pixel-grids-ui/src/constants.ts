/** Константы разметки и анимации для PixelInvaders. */

export const COLS = 8
export const ROWS = 8
export const GAP = 8

/** Размеры 8-й сетки (остальные 8×8). */
export const COLS_GRID8 = 9
export const ROWS_GRID8 = 8

/** Нижняя широкая сетка */
export const WIDE_COLS = 127
export const WIDE_ROWS = 16

/** Вертикальный сдвиг для центрирования 8-строчных рисунков в WIDE_ROWS. */
export const WIDE_VERT_OFFSET = (WIDE_ROWS - 8) / 2

/** Сдвиг spaceship вправо на длинной сетке. */
export const WIDE_SPACESHIP_COL_OFFSET = 2
/** Цикл движения корабля вверх-вниз: смещение по строкам по фазам (0..7). */
export const SPACESHIP_ROW_OFFSETS = [0, 1, 2, 2, 1, 0, -1, -2]
export const SPACESHIP_MOVE_EVERY_FRAMES = 48
/** Сдвиг invader по вертикали: 0 = по центру (8 строк в 16). */
export const WIDE_INVADER_ROW_OFFSET = 0

/** Бластер: 3×2 пикселя. Старт — из середины справа корабля. */
export const BLASTER_WIDTH = 3
export const BLASTER_HEIGHT = 2
export const BLASTER_MOVE_EVERY = 1
export const BLASTER_START_COL = 10
export const BLASTER_ROW_OFFSET =
  WIDE_VERT_OFFSET + (8 - BLASTER_HEIGHT) / 2

export const INVADER_WIDTH = 8
export const INVADER_MOVE_EVERY = 9
export const INVADER_GAP_COLS = 4
export const INVADER_SPAWN_EVERY_FRAMES =
  (INVADER_WIDTH + INVADER_GAP_COLS) * INVADER_MOVE_EVERY

/** Змейка: низ → середина → верх → середина (id % 4 → 0,1,2,3). */
export const INVADER_ROW_BOTTOM =
  (WIDE_ROWS - INVADER_WIDTH) - (WIDE_VERT_OFFSET + WIDE_INVADER_ROW_OFFSET)
export const INVADER_ROW_MIDDLE = 1
export const INVADER_ROW_TOP = -(WIDE_VERT_OFFSET + WIDE_INVADER_ROW_OFFSET) + 2
export const INVADER_LANE_ROW_OFFSETS: [number, number, number, number] = [
  INVADER_ROW_BOTTOM,
  INVADER_ROW_MIDDLE,
  INVADER_ROW_TOP,
  INVADER_ROW_MIDDLE,
]

export function getInvaderRowOffset(id: number): number {
  return INVADER_LANE_ROW_OFFSETS[id % 4]
}

/** Тайминги взрывов (ms). */
export const EXPLODE_TO_5_MS = 120
export const REMOVE_INVADER_MS = 200
export const BLASTER_RESPAWN_MS = 400

/** Цвета фона и выключенного пикселя. */
export const BG = '#0a0a0a'
export const PIXEL_OFF = '#1a1a1a'
/** Цвет заливки рисунков (лаймовый зелёный). */
export const GRID_FILL_COLOR = '#ADFF2F'
