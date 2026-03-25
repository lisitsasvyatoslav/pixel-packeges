import type { RefObject } from 'react';
import type { Frame, ImageFit, ImageMode } from './types';
import type { ImageFrameOptions } from './imageFrame';
export type UseGlyphDialFramesParams = {
    text: string;
    imageSrc?: string;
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
