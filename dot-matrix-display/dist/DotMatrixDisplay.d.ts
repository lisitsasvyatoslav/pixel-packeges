import type { ImageFit, ImageMode } from './glyphDial/types';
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
    className?: string;
};
export declare const DotMatrixDisplay: import("react").ForwardRefExoticComponent<DotMatrixDisplayProps & import("react").RefAttributes<HTMLCanvasElement>>;
