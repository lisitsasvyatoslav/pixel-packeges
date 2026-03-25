import type { Frame, ImageDither, ImageFit, ImageMode } from './types';
export type ImageFrameOptions = {
    fit: ImageFit;
    threshold: number;
    samples: number;
    invert: boolean;
    dither: ImageDither;
    mode: ImageMode;
};
export declare function loadImageBitmapFromSrc(src: string): Promise<ImageBitmap>;
/** Пул canvas для live GIF — не создавать элемент на каждый кадр. */
export type ImageSampleCanvasPool = {
    canvas: HTMLCanvasElement | null;
    w: number;
    h: number;
};
/** Create a Frame from current frame of an HTMLImageElement (e.g. animated GIF). Sync. */
export declare function createImageFrameFromImage(img: HTMLImageElement, rows: number, cols: number, opts: ImageFrameOptions, pool?: ImageSampleCanvasPool): Frame;
export declare function createImageFrameFromBitmap(bitmap: ImageBitmap, rows: number, cols: number, opts: ImageFrameOptions): Frame;
