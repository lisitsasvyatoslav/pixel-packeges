import type { VideoPixelLimits } from './videoPixel/videoPixelFrames';
import type { Frame, ImageFit } from './types';
/** Один кадр в ImageBitmap → матрица (медленнее decode-canvas-пайплайна из-за лишнего GPU-битмапа). */
export declare function videoBitmapToPixelFrame(bitmap: ImageBitmap, rows: number, cols: number, fit: ImageFit, samplesPerCell: number, invert: boolean): Frame;
/**
 * Кадр уже нарисован на canvas cw×ch (как в loadVideoPixelFrames) — без createImageBitmap.
 */
export declare function videoDecodeCanvasToPixelFrame(canvas: HTMLCanvasElement, cw: number, ch: number, rows: number, cols: number, fit: ImageFit, samplesPerCell: number, invert: boolean): Frame;
export type ExtractVideoPixelFramesParams = {
    src: string;
    rows: number;
    cols: number;
    sampleFps: number;
    imageFit: ImageFit;
    imageInvert: boolean;
    /** Подвыборок на ячейку. По умолчанию 2 (быстрый путь для превью). */
    samplesPerCell?: number;
    limits?: VideoPixelLimits;
    /** См. `loadVideoPixelFrames` — `done` кадров из `total`. */
    onFrameProgress?: (done: number, total: number) => void;
};
/**
 * Отдельная цепочка «видео → пиксели»: тот же seek/ canvas в loadVideoPixelFrames,
 * но растр считается только здесь (WebM/VP8 и т.д. без общей логики картинок).
 */
export declare function extractVideoPixelFrames(params: ExtractVideoPixelFramesParams): Promise<{
    frames: Frame[];
    delaysMs: number[];
}>;
