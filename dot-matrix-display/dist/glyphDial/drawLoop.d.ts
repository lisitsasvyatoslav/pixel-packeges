import type { Frame } from './types';
export type GlyphDialDrawParams = {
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
    baseFrame: Frame;
    imageFrame: Frame | null;
    imageFrames: Frame[] | null;
    imageFrameDelaysMs: number[];
    gifImage: HTMLImageElement | null;
    imageFrameOpts: import('./imageFrame').ImageFrameOptions | null;
    /** Target FPS for GIF animation (lower = slower). Default 15. */
    gifFps?: number;
    scroll: boolean;
    scrollSpeed: number;
    scrollGap: number;
    /** Паразитная полоса: узкий горизонтальный шум проходит сверху вниз, за ней — стабильный текст */
    textEntranceRollBand?: boolean;
    /** Длительность прохода полосы, мс (по умолчанию ~950) */
    textEntranceRollBandMs?: number;
    /**
     * Режим spot-halftone: яркость ячейки задаёт размер пятна (эллипс или квадрат), не прозрачность
     * (тёмный фон + пятна pixelColor).
     */
    mapIntensityToDotRadius?: boolean;
    /** Доля зазора между пикселями от меньшей стороны ячейки (0.04…0.45). По умолчанию 0.2. */
    pixelGapRatio?: number;
    /** Степень в формуле размера: r ∝ яркость^exponent (0.5 ≈ √, 1 — линейно). */
    spotHalftoneSizeExponent?: number;
    /** Нижний порог масштаба пятна (не рисуем меньше). По умолчанию 0.04. */
    spotHalftoneMinScale?: number;
    /** Масштаб при полной яркости (≤ 1). По умолчанию 0.98. */
    spotHalftoneMaxScale?: number;
    /**
     * Spot-halftone: не рисовать пятно, если яркость ячейки &lt; порога (0…1).
     * Убирает мелкие точки на тёмном фоне; остаются крупные пятна на светлых участках.
     */
    spotHalftoneIntensityFloor?: number;
    /** Фон под сеткой: градиент как раньше или сплошной цвет. */
    matrixBackgroundMode?: 'gradient' | 'solid';
    /** Для matrixBackgroundMode === 'solid'. */
    matrixSolidBackgroundColor?: string;
    /** Поворот сетки пикселей вокруг центра контента, градусы (только режим картинки/GIF, не текст). */
    gridRotationDeg?: number;
    /**
     * Пока true — продолжаем rAF, чтобы после асинхронного декода (видео/GIF с URL) подхватить кадры.
     * Иначе первый кадр без кадров останавливает анимацию и холст не обновится.
     */
    pendingImageDecode?: boolean;
};
export declare function startGlyphDialDrawLoop(canvas: HTMLCanvasElement, params: GlyphDialDrawParams): () => void;
