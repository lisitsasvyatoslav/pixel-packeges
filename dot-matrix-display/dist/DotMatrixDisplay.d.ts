import { type RefObject } from 'react';
import { type ImageMediaType, type VideoPixelProgress } from './glyphDial/useGlyphDialFrames';
import type { Frame, ImageFit, ImageMode } from './glyphDial/types';
export type DotMatrixDisplayProps = {
    text?: string;
    imageSrc?: string;
    imageFit?: ImageFit;
    imageThreshold?: number;
    imageInvert?: boolean;
    imageMode?: ImageMode;
    imageColor?: boolean;
    shape?: 'circle' | 'rect';
    size?: number;
    width?: number;
    height?: number;
    cornerRadius?: number;
    contentPadding?: number;
    rows?: number;
    cols?: number;
    pixelShape?: 'circle' | 'square';
    pixelColor?: string;
    scale?: number;
    letterSpacing?: number;
    scroll?: boolean;
    /** Текст один раз по центру, без повтора (имеет приоритет над scroll для текста) */
    textNoRepeat?: boolean;
    scrollSpeed?: number;
    scrollGap?: number;
    /** Паразитная полоса при появлении текста (только текст, без картинки/GIF) */
    textEntranceRollBand?: boolean;
    /** Длительность прохода полосы, мс (450–2200; по умолчанию 950) */
    textEntranceRollBandMs?: number;
    /** GIF playback speed in frames per second (lower = slower). Default 15. */
    gifFps?: number;
    /**
     * `video` — трактовать `imageSrc` как видео и семплировать в кадры сетки (blob:/data:/http:).
     * По умолчанию `auto` — прежняя логика (GIF/картинка).
     */
    imageMediaType?: ImageMediaType;
    /** Сообщение об ошибке декодирования видео или сброс (null). */
    onMediaDecodeError?: (message: string | null) => void;
    /**
     * Прогресс декодирования видео в пиксели (`imageMediaType="video"`).
     * `null` — нет активной обработки или она завершена.
     */
    onVideoPixelProgress?: (progress: VideoPixelProgress | null) => void;
    /**
     * Внешние покадровые кадры (например кастомный растр в приложении).
     * Если массив непустой, подменяют декодирование imageSrc для отрисовки и экспорта.
     */
    externalPixelFrames?: Frame[] | null;
    /** Задержки к кадрам из externalPixelFrames (мс); если длина не совпадает — берётся gifFps. */
    externalPixelFrameDelaysMs?: number[];
    /**
     * true — внешний пайплайн ещё не отдал кадры (halftone и т.д.); крутим rAF, чтобы не зависнуть на пустом холсте.
     */
    externalRasterPending?: boolean;
    /**
     * Яркость ячейки → размер «пятна» (spot halftone), а не прозрачность:
     * для circle — радиус эллипса, для square — сторона квадрата.
     * Одноцветный кадр без rgb.
     */
    mapIntensityToDotRadius?: boolean;
    /** Доля зазора между пикселями (0.04…0.45). По умолчанию 0.2. */
    pixelGapRatio?: number;
    /** Степень: размер ∝ яркость^exponent (0.5 как раньше — квадратный корень). */
    spotHalftoneSizeExponent?: number;
    spotHalftoneMinScale?: number;
    spotHalftoneMaxScale?: number;
    /** 0…1: яркость ниже порога — пятно не рисуется (нет мелочи на фоне). */
    spotHalftoneIntensityFloor?: number;
    matrixBackgroundMode?: 'gradient' | 'solid';
    matrixSolidBackgroundColor?: string;
    gridRotationDeg?: number;
    className?: string;
    /** Императивный API (например экспорт SVG). Не заменяет ref на элемент canvas. */
    matrixApiRef?: RefObject<DotMatrixMatrixApi | null>;
};
export type DotMatrixMatrixApi = {
    /** Статичная картинка в сетке (не GIF-анимация и не скрытый img для GIF). */
    exportStaticImageSvg: () => string | null;
    /** Текст в сетке; null если сейчас показывается картинка или GIF. */
    exportTextSvg: () => string | null;
    /**
     * Пиксельная анимация из декодированного GIF (`imageFrames`) → GIF-файл.
     * null если нет покадровых кадров (статичная картинка, только потоковый GIF через img и т.п.).
     */
    exportPixelAnimationGif: () => Blob | null;
    /**
     * Те же кадры, что и для GIF: один SVG со SMIL (calcMode discrete) и path по цвету (скорость по gifFps).
     */
    exportPixelAnimationSvg: () => string | null;
};
export declare const DotMatrixDisplay: import("react").ForwardRefExoticComponent<DotMatrixDisplayProps & import("react").RefAttributes<HTMLCanvasElement>>;
