import { type GlyphDialImageRenderParams } from './renderGlyphDialImageFrame';
import type { Frame } from './types';
export type PixelAnimationGifExportParams = GlyphDialImageRenderParams & {
    /** Как у DotMatrixDisplay / drawLoop: скорость смены кадров в экспортируемом GIF. */
    gifFps?: number;
};
/**
 * Собирает анимированный GIF из уже пикселизированных кадров (после loadGifFrames).
 * Длительность каждого кадра совпадает с превью на дисплее: `1000 / gifFps` мс (как в drawLoop),
 * а не тайминги из файла-источника.
 * Параметр `delaysMs` оставлен для совместимости API и не влияет на тайминг.
 * Возвращает null в SSR или если кадров нет.
 */
export declare function encodePixelAnimationGifBlob(frames: Frame[], _delaysMs: number[], params: PixelAnimationGifExportParams): Blob | null;
