import type { Frame } from './types';
export type DotMatrixContentMode = 'image' | 'text';
export type DotMatrixFrameSvgOptions = {
    size: number;
    width?: number;
    height?: number;
    contentPadding?: number;
    rows: number;
    cols: number;
    shape: 'circle' | 'rect';
    cornerRadius: number;
    pixelShape: 'circle' | 'square';
    pixelColor: string;
    frame: Frame;
    /** `image` — как drawLoop для картинки; `text` — скролл/центрирование и ячейки как у текста */
    contentMode: DotMatrixContentMode;
    scroll?: boolean;
    scrollSpeed?: number;
    textEntranceRollBand?: boolean;
    textEntranceRollBandMs?: number;
    /**
     * Момент экспорта для текста: секунды «анимации» drawLoop (скролл = floor(sec * scrollSpeed) колонок).
     * Полоса появления: до конца длительности — шумная полоса; после — чистый текст.
     */
    textExportElapsedSec?: number;
    /** Как drawLoop.mapIntensityToDotRadius — image, без RGB; circle или square. */
    mapIntensityToDotRadius?: boolean;
    pixelGapRatio?: number;
    spotHalftoneSizeExponent?: number;
    spotHalftoneMinScale?: number;
    spotHalftoneMaxScale?: number;
    spotHalftoneIntensityFloor?: number;
    matrixBackgroundMode?: 'gradient' | 'solid';
    matrixSolidBackgroundColor?: string;
    /** Поворот сетки вокруг центра контента (только image). */
    gridRotationDeg?: number;
};
/** @deprecated используйте buildDotMatrixFrameSvg с contentMode: 'image' */
export type StaticImageDotMatrixSvgOptions = Omit<DotMatrixFrameSvgOptions, 'contentMode' | 'scroll' | 'scrollSpeed' | 'textEntranceRollBand' | 'textEntranceRollBandMs' | 'textExportElapsedSec'>;
/**
 * SVG кадра дисплея: та же геометрия и логика семплинга, что drawLoop для image или text.
 */
export declare function buildDotMatrixFrameSvg(opts: DotMatrixFrameSvgOptions): string;
/** Статичная картинка в сетке (без скролла текста). */
export declare function buildStaticImageDotMatrixSvg(opts: StaticImageDotMatrixSvgOptions): string;
export type DotMatrixAnimatedSvgLayoutOpts = Omit<StaticImageDotMatrixSvgOptions, 'frame'>;
/**
 * Только группы пикселей (выкл/вкл) для режима image — без фона, clip и корневого svg.
 * Для наслоения кадров в анимированном SVG.
 */
export declare function buildDotMatrixImagePixelGroupsOnly(opts: StaticImageDotMatrixSvgOptions & {
    includeOffPixels?: boolean;
    includeOnPixels?: boolean;
    allOffPixels?: boolean;
}): string;
/**
 * Как buildDotMatrixImagePixelGroupsOnly, но точки одного fill/fill-opacity — в одном `<path>` (меньше узлов, выше FPS).
 */
export declare function buildDotMatrixImagePixelPathsOnly(opts: StaticImageDotMatrixSvgOptions & {
    includeOffPixels?: boolean;
    includeOnPixels?: boolean;
    allOffPixels?: boolean;
    mapIntensityToDotRadius?: boolean;
}): string;
