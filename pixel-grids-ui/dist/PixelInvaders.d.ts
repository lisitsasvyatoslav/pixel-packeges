import type { PixelGridExportHandle } from './pixelGridExportHandle';
export type PixelInvadersProps = {
    /** Размер одной ячейки в пикселях */
    cellSize?: number;
    /** Цвет включённых пикселей */
    pixelColor?: string;
    /** Ширина широкой сетки в колонках (число «пикселей» по горизонтали). По умолчанию 127. */
    wideCols?: number;
    /** Высота сетки в строках (8…96). Полосы инвейдеров и центрирование пересчитываются. По умолчанию 16. */
    wideRows?: number;
    /** Множитель скорости анимации широкой сетки (корабль, бластер, инвейдеры). 1 = по умолчанию. */
    animationSpeed?: number;
    className?: string;
};
/** Пиксельная анимация в стиле Space Invaders: корабль, бластер, инвейдеры на широкой сетке. */
export declare const PixelInvaders: import("react").ForwardRefExoticComponent<PixelInvadersProps & import("react").RefAttributes<PixelGridExportHandle>>;
