export type PixelInvadersProps = {
    /** Размер одной ячейки в пикселях */
    cellSize?: number;
    /** Цвет включённых пикселей */
    pixelColor?: string;
    /** Ширина широкой сетки в колонках (число «пикселей» по горизонтали). По умолчанию 127. */
    wideCols?: number;
    /** Множитель скорости анимации широкой сетки (корабль, бластер, инвейдеры). 1 = по умолчанию. */
    animationSpeed?: number;
    className?: string;
};
/** Пиксельная анимация в стиле Space Invaders: корабль, бластер, инвейдеры на широкой сетке. */
export declare function PixelInvaders({ cellSize, pixelColor, wideCols, animationSpeed, className, }: PixelInvadersProps): import("react/jsx-runtime").JSX.Element;
