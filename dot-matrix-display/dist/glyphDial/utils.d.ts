export declare function clamp01(n: number): number;
/**
 * Масштаб пятна spot-halftone: яркость tPix ∈ [0,1], r = t^exponent * maxScale.
 * Возвращает 0, если ниже minScale (ячейку не рисуем как «вкл»).
 */
export declare function spotHalftoneScaleFromIntensity(tPix: number, exponent: number, minScale: number, maxScale: number): number;
export declare function getDefaultContentPadding(w: number, h: number): number;
export type Rgb = {
    r: number;
    g: number;
    b: number;
};
export declare function parseCssColorToRgb(color: string): Rgb;
