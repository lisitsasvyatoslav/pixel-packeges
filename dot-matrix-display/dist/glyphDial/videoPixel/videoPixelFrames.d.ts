import type { ImageFrameOptions } from '../imageFrame';
import type { Frame } from '../types';
import type { VideoPixelLimits } from './videoPixelLimits';
export { VIDEO_PIXEL_LIMITS } from './videoPixelLimits';
export type { VideoPixelLimits } from './videoPixelLimits';
export type LoadVideoPixelFramesParams = {
    src: string;
    rows: number;
    cols: number;
    opts: ImageFrameOptions;
    /** Как gifFps на дисплее: интервал между кадрами ~ 1/sampleFps. */
    sampleFps: number;
    limits?: VideoPixelLimits;
    /** Если задано, подменяет createImageFrameFromBitmap (кастомная пикселизация). */
    mapBitmapToFrame?: (bitmap: ImageBitmap, rows: number, cols: number) => Frame;
    /**
     * Быстрый путь: кадр уже в decode-canvas (cw×ch), без createImageBitmap на кадр.
     * Если задано вместе с mapBitmapToFrame — используется это.
     */
    mapDecodeCanvasToFrame?: (ctx: CanvasRenderingContext2D, cw: number, ch: number, rows: number, cols: number) => Frame;
    /** Покадровый прогресс извлечения: `done` обработано, `total` запланировано. */
    onFrameProgress?: (done: number, total: number) => void;
};
/**
 * Разбор видео (blob:/data:/https:) в массив пиксельных кадров.
 * @throws Error с понятным текстом при нарушении лимитов или сбое декодера.
 */
export declare function loadVideoPixelFrames(params: LoadVideoPixelFramesParams): Promise<{
    frames: Frame[];
    delaysMs: number[];
}>;
