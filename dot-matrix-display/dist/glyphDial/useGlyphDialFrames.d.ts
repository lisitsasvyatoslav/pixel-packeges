import type { RefObject } from 'react';
import type { Frame, ImageFit, ImageMode } from './types';
import type { ImageFrameOptions } from './imageFrame';
export type ImageMediaType = 'auto' | 'video';
/** Прогресс декода видео в пиксели (`imageMediaType === 'video'`). */
export type VideoPixelProgress = {
    done: number;
    total: number;
};
export type UseGlyphDialFramesParams = {
    text: string;
    imageSrc?: string;
    /** `video` — `imageSrc` декодируется как видео (обычно blob: от загрузки файла). */
    imageMediaType?: ImageMediaType;
    imageFit: ImageFit;
    imageThreshold: number;
    imageInvert: boolean;
    imageMode: ImageMode | undefined;
    imageColor: boolean;
    rows: number;
    cols: number;
    shape: 'circle' | 'rect';
    scale: number;
    letterSpacing: number;
    scroll: boolean;
    /** Текст один раз по центру, без повтора */
    textNoRepeat?: boolean;
    scrollGap: number;
    /** Частота семпла видео в кадры (как gifFps у дисплея). */
    gifFps?: number;
    /** Ошибка декодирования видео или сброс (null). */
    onMediaDecodeError?: (message: string | null) => void;
    /** Прогресс покадровой обработки видео; `null` — не декодируем / готово / сброс. */
    onVideoPixelProgress?: (progress: VideoPixelProgress | null) => void;
};
export type UseGlyphDialFramesOptions = {
    /** Ref to the <img> that the component renders for blob URL GIFs (so the browser animates it). */
    liveGifImgRef?: RefObject<HTMLImageElement | null>;
};
export declare function useGlyphDialFrames(params: UseGlyphDialFramesParams, options?: UseGlyphDialFramesOptions): {
    baseFrame: Frame;
    imageFrame: Frame | null;
    imageFrames: Frame[] | null;
    imageFrameDelaysMs: number[];
    gifImage: HTMLImageElement | null;
    imageFrameOpts: ImageFrameOptions | null;
};
