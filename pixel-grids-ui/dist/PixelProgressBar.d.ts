import type { PixelGridExportHandle } from './pixelGridExportHandle';
export type PixelProgressBarProps = {
    /** Заполнение, 0–100 (игнорируется в режиме loading) */
    value: number;
    /** Число строк пиксельной сетки */
    rows: number;
    /** Число колонок (ширина полосы в «пикселях») */
    cols: number;
    /** Размер ячейки в px (по умолчанию 12) */
    cellSize?: number;
    /** Цвет заполненных пикселей */
    fillColor?: string;
    /** Режим загрузки: анимация заполнения от 0 до 100 */
    loading?: boolean;
    /** Длительность одного цикла 0→100 в мс (по умолчанию 4000) */
    loadingDuration?: number;
    /** Зацикливать анимацию (по умолчанию true) */
    loadingLoop?: boolean;
    /**
     * Сколько RAF-кадров на один шаг фазы глитча при `loading` (больше — реже мерцание).
     * По умолчанию берётся из библиотечного дефолта (~48).
     */
    loadingGlitchFrameStride?: number;
    /**
     * `true` — три уровня яркости и глитч у кончика полоски.
     * `false` — как раньше: залито одним `fillColor`, незалито выкл (без полупрозрачных точек).
     * @default true
     */
    tipGlitchTiers?: boolean;
    /**
     * Незаполненные ячейки как у PixelInvaders (`PIXEL_OFF`), без полупрозрачного ghost.
     */
    neutralOffPixels?: boolean;
    className?: string;
    'aria-label'?: string;
};
/** Пиксельная полоса прогресса: слева направо по колонкам. */
export declare const PixelProgressBar: import("react").ForwardRefExoticComponent<PixelProgressBarProps & import("react").RefAttributes<PixelGridExportHandle>>;
