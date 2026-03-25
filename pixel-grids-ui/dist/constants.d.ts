/** Константы разметки и анимации для PixelInvaders. */
export declare const COLS = 8;
export declare const ROWS = 8;
export declare const GAP = 8;
/** Размеры 8-й сетки (остальные 8×8). */
export declare const COLS_GRID8 = 9;
export declare const ROWS_GRID8 = 8;
/** Нижняя широкая сетка */
export declare const WIDE_COLS = 127;
export declare const WIDE_ROWS = 16;
/** Вертикальный сдвиг для центрирования 8-строчных рисунков в WIDE_ROWS. */
export declare const WIDE_VERT_OFFSET: number;
/** Сдвиг spaceship вправо на длинной сетке. */
export declare const WIDE_SPACESHIP_COL_OFFSET = 2;
/** Цикл движения корабля вверх-вниз: смещение по строкам по фазам (0..7). */
export declare const SPACESHIP_ROW_OFFSETS: number[];
export declare const SPACESHIP_MOVE_EVERY_FRAMES = 48;
/** Сдвиг invader по вертикали: 0 = по центру (8 строк в 16). */
export declare const WIDE_INVADER_ROW_OFFSET = 0;
/** Бластер: 3×2 пикселя. Старт — из середины справа корабля. */
export declare const BLASTER_WIDTH = 3;
export declare const BLASTER_HEIGHT = 2;
export declare const BLASTER_MOVE_EVERY = 1;
export declare const BLASTER_START_COL = 10;
export declare const BLASTER_ROW_OFFSET: number;
export declare const INVADER_WIDTH = 8;
export declare const INVADER_MOVE_EVERY = 9;
export declare const INVADER_GAP_COLS = 4;
export declare const INVADER_SPAWN_EVERY_FRAMES: number;
/** Змейка: низ → середина → верх → середина (id % 4 → 0,1,2,3). */
export declare const INVADER_ROW_BOTTOM: number;
export declare const INVADER_ROW_MIDDLE = 1;
export declare const INVADER_ROW_TOP: number;
export declare const INVADER_LANE_ROW_OFFSETS: [number, number, number, number];
export declare function getInvaderRowOffset(id: number): number;
/** Тайминги взрывов (ms). */
export declare const EXPLODE_TO_5_MS = 120;
export declare const REMOVE_INVADER_MS = 200;
export declare const BLASTER_RESPAWN_MS = 400;
/** Цвета фона и выключенного пикселя. */
export declare const BG = "#0a0a0a";
export declare const PIXEL_OFF = "#1a1a1a";
/** Цвет заливки рисунков (лаймовый зелёный). */
export declare const GRID_FILL_COLOR = "#ADFF2F";
