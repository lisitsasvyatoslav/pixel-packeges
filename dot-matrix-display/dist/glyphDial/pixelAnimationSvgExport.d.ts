import { type DotMatrixAnimatedSvgLayoutOpts } from './frameToSvg';
import type { Frame } from './types';
export type PixelAnimationSvgExportParams = DotMatrixAnimatedSvgLayoutOpts & {
    gifFps?: number;
};
/**
 * Вектор: «выкл» — статичные path; «вкл» по кадру — path, слитые по цвету/opacity.
 * Смена кадров — SMIL discrete (без мерцания от CSS linear между keyframes).
 */
export declare function buildAnimatedDotMatrixSvg(frames: Frame[], params: PixelAnimationSvgExportParams): string | null;
