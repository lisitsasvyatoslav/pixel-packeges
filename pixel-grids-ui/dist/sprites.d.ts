/**
 * Данные спрайтов (координаты пикселей) и функции построения массивов пикселей для сеток.
 * Координаты [col, row] в формате 1-based.
 */
import type { WideInvader } from './types';
/** Пиксели бластера относительно левого верхнего угла (col, row). */
export declare const BLASTER_PIXELS: [number, number][];
/** Залитые пиксели для 1–8 сеток. Координаты [col, row] 1-based. */
export declare const GRID1_FILLED: [number, number][];
export declare const GRID2_FILLED: [number, number][];
export declare const GRID3_FILLED: [number, number][];
export declare const GRID4_FILLED: [number, number][];
export declare const GRID5_FILLED: [number, number][];
export declare const GRID7_FILLED: [number, number][];
export declare const GRID8_FILLED: [number, number][];
export declare function getGrid1PixelData(color: string): (string | null)[];
export declare function getGrid2PixelData(color: string): (string | null)[];
export declare function getGrid3PixelData(color: string): (string | null)[];
export declare function getGrid4PixelData(color: string): (string | null)[];
export declare function getGrid5PixelData(color: string): (string | null)[];
export declare function getGrid7PixelData(color: string): (string | null)[];
export declare function getGrid8PixelData(color: string): (string | null)[];
/**
 * Строит массив пикселей для широкой сетки: корабль слева, invaders справа, бластер.
 * @param wideCols — число колонок по горизонтали.
 * @param wideRows — число строк сетки (8…96).
 * @param target — при длине wideCols*wideRows буфер переиспользуется (без новой аллокации).
 */
export declare function getWideGridPixelData(color: string, spaceshipFilled: [number, number][], grid3Filled: [number, number][], grid4Filled: [number, number][], grid5Filled: [number, number][], blasterCol: number | null, invaders: WideInvader[], spaceshipRowOffset: number, blasterRowOffset: number, wideCols: number, wideRows: number, target?: (string | null)[]): (string | null)[];
