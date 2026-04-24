import type { Frame } from './types';
export type GlyphDialImageRenderParams = {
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
    mapIntensityToDotRadius?: boolean;
    pixelGapRatio?: number;
    spotHalftoneSizeExponent?: number;
    spotHalftoneMinScale?: number;
    spotHalftoneMaxScale?: number;
    spotHalftoneIntensityFloor?: number;
    matrixBackgroundMode?: 'gradient' | 'solid';
    matrixSolidBackgroundColor?: string;
    gridRotationDeg?: number;
};
/**
 * Один кадр «картинки» в сетке — та же геометрия и альфы, что в drawLoop (без скролла и полосы текста).
 */
export declare function renderGlyphDialImageFrame(ctx: CanvasRenderingContext2D, params: GlyphDialImageRenderParams, active: Frame): void;
