/** Константы разметки и анимации для PixelInvaders. */
export declare const COLS = 8;
export declare const ROWS = 8;
export declare const GAP = 8;
/** Размеры 8-й сетки (остальные 8×8). */
export declare const COLS_GRID8 = 9;
export declare const ROWS_GRID8 = 8;
/** Нижняя широкая сетка */
export declare const WIDE_COLS = 127;
/** Высота широкой сетки по умолчанию (строк). */
export declare const DEFAULT_WIDE_ROWS = 16;
/** @deprecated используйте `DEFAULT_WIDE_ROWS` */
export declare const WIDE_ROWS = 16;
export declare const MIN_WIDE_ROWS = 8;
export declare const MAX_WIDE_ROWS = 96;
/** Высота спрайта инвейдера/корабля в строках сетки (GRID3 / корабль 8 рядов). */
export declare const INVADER_SPRITE_HEIGHT = 8;
export declare function clampWideRows(raw: number | undefined | null): number;
/** Вертикальный сдвиг для центрирования 8-строчных рисунков в `wideRows`. */
export declare function computeWideVertOffset(wideRows: number, spriteH?: number): number;
/** @deprecated для фиксированных 16 рядов; используйте `computeWideVertOffset(wideRows)` */
export declare const WIDE_VERT_OFFSET: number;
/** Сдвиг spaceship вправо на длинной сетке. */
export declare const WIDE_SPACESHIP_COL_OFFSET = 2;
/** Цикл движения корабля вверх-вниз: смещение по строкам по фазам (0..7). */
export declare const SPACESHIP_ROW_OFFSETS: number[];
export declare const SPACESHIP_MOVE_EVERY_FRAMES = 48;
/** Сдвиг invader по вертикали: 0 = по центру. */
export declare const WIDE_INVADER_ROW_OFFSET = 0;
/** Бластер: 3×2 пикселя. Старт — из середины справа корабля. */
export declare const BLASTER_WIDTH = 3;
export declare const BLASTER_HEIGHT = 2;
export declare const BLASTER_MOVE_EVERY = 1;
export declare const BLASTER_START_COL = 10;
/** Базовая строка бластера (без `blasterRowOffset` из анимации). */
export declare function computeBlasterRowOffsetBase(wideRows: number, spriteH?: number): number;
/** @deprecated используйте `computeBlasterRowOffsetBase(wideRows)` */
export declare const BLASTER_ROW_OFFSET: number;
export declare const INVADER_WIDTH = 8;
export declare const INVADER_MOVE_EVERY = 9;
export declare const INVADER_GAP_COLS = 4;
export declare const INVADER_SPAWN_EVERY_FRAMES: number;
/**
 * Вертикальные смещения полос «змейки» инвейдеров (низ → середина → верх → середина),
 * масштабируются с `wideRows`; при 16 строках совпадают с прежней геометрией.
 */
export declare function computeInvaderLaneRowOffsets(wideRows: number, spriteH?: number, invFine?: number): readonly [number, number, number, number];
export declare function getInvaderRowOffset(id: number, wideRows: number): number;
/** @deprecated для фиксированных 16 рядов; используйте `computeInvaderLaneRowOffsets` */
export declare const INVADER_ROW_BOTTOM: number;
/** @deprecated */
export declare const INVADER_ROW_MIDDLE = 1;
/** @deprecated */
export declare const INVADER_ROW_TOP: number;
/** @deprecated */
export declare const INVADER_LANE_ROW_OFFSETS: [number, number, number, number];
/** Тайминги взрывов (ms). */
export declare const EXPLODE_TO_5_MS = 120;
export declare const REMOVE_INVADER_MS = 200;
export declare const BLASTER_RESPAWN_MS = 400;
/** Цвета фона и выключенного пикселя. */
export declare const BG = "#0a0a0a";
export declare const PIXEL_OFF = "#1a1a1a";
/** Цвет заливки рисунков (лаймовый зелёный). */
export declare const GRID_FILL_COLOR = "#ADFF2F";
