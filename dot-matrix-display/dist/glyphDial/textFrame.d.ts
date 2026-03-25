import type { Frame } from './types';
export type TextFrameOptions = {
    text: string;
    rows: number;
    cols: number;
    scale: number;
    letterSpacing: number;
    yOffset: number;
    gapCols: number;
    /** Текст один раз по центру полосы, без повтора */
    noRepeat?: boolean;
};
export declare function createTextFrame(opts: TextFrameOptions): Frame;
