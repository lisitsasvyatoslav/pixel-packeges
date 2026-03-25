import type { Frame } from './types';
export type GlyphDialDrawParams = {
    size: number;
    width?: number;
    height?: number;
    contentPadding?: number;
    rows: number;
    cols: number;
    shape: 'circle' | 'rect';
    cornerRadius: number;
    pixelShape: 'circle' | 'square';
    pixelColor: string;
    baseFrame: Frame;
    imageFrame: Frame | null;
    imageFrames: Frame[] | null;
    imageFrameDelaysMs: number[];
    gifImage: HTMLImageElement | null;
    imageFrameOpts: import('./imageFrame').ImageFrameOptions | null;
    /** Target FPS for GIF animation (lower = slower). Default 15. */
    gifFps?: number;
    scroll: boolean;
    scrollSpeed: number;
    scrollGap: number;
    /** Паразитная полоса: узкий горизонтальный шум проходит сверху вниз, за ней — стабильный текст */
    textEntranceRollBand?: boolean;
    /** Длительность прохода полосы, мс (по умолчанию ~950) */
    textEntranceRollBandMs?: number;
};
export declare function startGlyphDialDrawLoop(canvas: HTMLCanvasElement, params: GlyphDialDrawParams): () => void;
