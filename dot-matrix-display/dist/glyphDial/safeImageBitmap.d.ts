/**
 * createImageBitmap() падает с allocation error на очень больших кадрах
 * (память GPU). Обычные картинки даунскейлим умеренно; для GIF — отдельный потолок.
 */
export type ImageBitmapSafeLimits = {
    maxSide: number;
    maxPixels: number;
};
export declare const IMAGE_BITMAP_SAFE_LIMITS: {
    readonly maxSide: 2048;
    readonly maxPixels: number;
};
/**
 * Декод GIF по URL. При сбое `createImageBitmap` размер шагами уменьшается в `createImageBitmapSafe`.
 * 8192 — верхняя планка под мощные GPU; на слабых кадр всё равно даунскейлится или падает после ретраев.
 */
export declare const GIF_FRAME_BITMAP_SAFE_LIMITS: ImageBitmapSafeLimits;
export declare function downscaleToSafeBitmapSize(w: number, h: number, limits?: ImageBitmapSafeLimits): {
    outW: number;
    outH: number;
};
/**
 * Создаёт ImageBitmap, при необходимости через canvas с уменьшением.
 * При сбое выделения уменьшает размер и повторяет.
 */
export declare function createImageBitmapSafe(source: CanvasImageSource, intrinsicW: number, intrinsicH: number, limits?: ImageBitmapSafeLimits): Promise<ImageBitmap>;
