export type GifBitmapDecodeResult = {
    bitmaps: ImageBitmap[];
    delaysMs: number[];
};
/**
 * Декодирует GIF в последовательность полных кадров (ImageBitmap).
 * Вызывающий обязан вызвать .close() у каждого bitmap после использования.
 */
export declare function decodeGifUrlToBitmaps(src: string): Promise<GifBitmapDecodeResult>;
