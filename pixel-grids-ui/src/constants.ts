/** Константы разметки и анимации для PixelInvaders. */

export const COLS = 8
export const ROWS = 8
export const GAP = 8

/** Размеры 8-й сетки (остальные 8×8). */
export const COLS_GRID8 = 9
export const ROWS_GRID8 = 8

/** Нижняя широкая сетка */
export const WIDE_COLS = 127
/** Высота сетки по умолчанию; фактическое значение задаётся пропом `wideRows` у `PixelInvaders`. */
export const WIDE_ROWS = 16

/** Сдвиг spaceship вправо на длинной сетке. */
export const WIDE_SPACESHIP_COL_OFFSET = 2
/** Устаревший цикл из 8 фаз (до динамического диапазона); оставлен как дефолт для хука. */
export const SPACESHIP_ROW_OFFSETS = [0, 1, 2, 2, 1, 0, -1, -2]
/** @deprecated Фаза корабля по вертикали привязана к шагу инвейдеров (`INVADER_MOVE_EVERY`) в `useWideGridAnimation`. */
export const SPACESHIP_MOVE_EVERY_FRAMES = 48
/** Дополнительный сдвиг invader по вертикали (обычно 0). */
export const WIDE_INVADER_ROW_OFFSET = 0

/** Бластер: 3×2 пикселя. Старт — из середины справа корабля. */
export const BLASTER_WIDTH = 3
export const BLASTER_HEIGHT = 2
export const BLASTER_MOVE_EVERY = 1
export const BLASTER_START_COL = 10

export const INVADER_WIDTH = 8
export const INVADER_MOVE_EVERY = 9
export const INVADER_GAP_COLS = 4
export const INVADER_SPAWN_EVERY_FRAMES =
  (INVADER_WIDTH + INVADER_GAP_COLS) * INVADER_MOVE_EVERY

/**
 * Сколько горизонтальных шагов конвоя инвейдеров даёт одну фазу вертикали корабля (больше — медленнее качается).
 * Настраивается пропом `invaderStepsPerSpaceshipPhase` у `PixelInvaders`.
 */
export const DEFAULT_INVADER_STEPS_PER_SPACESHIP_PHASE = 4

/** Тайминги взрывов (ms). */
export const EXPLODE_TO_5_MS = 120
export const REMOVE_INVADER_MS = 200
export const BLASTER_RESPAWN_MS = 400

/** Цвета фона и выключенного пикселя. */
export const BG = '#0a0a0a'
export const PIXEL_OFF = '#1a1a1a'
/** Цвет заливки рисунков (лаймовый зелёный). */
export const GRID_FILL_COLOR = '#ADFF2F'
