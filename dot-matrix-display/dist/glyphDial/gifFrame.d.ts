import type { Frame } from './types';
import { type ImageFrameOptions } from './imageFrame';
export type GifFrameResult = {
    frames: Frame[];
    delaysMs: number[];
};
declare function isGifUrl(src: string): boolean;
/** Blob URLs (e.g. from file upload) — используем live path, чтобы GIF анимировался. */
export declare function isBlobUrl(src: string): boolean;
/** Data URLs (base64) — тоже live path для анимации GIF. */
export declare function isDataUrl(src: string): boolean;
/** URL загруженного/встроенного изображения — рендерим <img> в компоненте для анимации. */
export declare function isLiveGifSrc(src: string): boolean;
/** Декодированный GIF как ImageBitmap на кадр (нужно .close() после использования). */
export declare function loadGifFrameBitmaps(src: string): Promise<import("./gifDecodeToBitmaps").GifBitmapDecodeResult>;
/** Пикселизация уже декодированных кадров (bitmap не закрываются). */
export declare function mapGifBitmapsToPixelFrames(bitmaps: readonly ImageBitmap[], rows: number, cols: number, opts: ImageFrameOptions): Frame[];
/**
 * Load GIF from URL, decompress all frames, composite them (with disposal),
 * then convert each full-frame image to a pixel Frame. Returns array of Frames
 * and per-frame delay in milliseconds.
 */
export declare function loadGifFrames(src: string, rows: number, cols: number, opts: ImageFrameOptions): Promise<GifFrameResult>;
export { isGifUrl };
