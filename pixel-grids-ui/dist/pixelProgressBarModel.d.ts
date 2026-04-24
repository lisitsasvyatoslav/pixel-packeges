/**
 * Чистая логика пиксельной полосы прогресса (без React).
 * Используется PixelProgressBar и при необходимости тестами.
 */
/**
 * Сколько RAF-кадров на одну смену фазы глитча (больше — медленнее).
 * Паттерн не должен зависеть от displayValue — иначе он меняется каждый кадр анимации.
 */
export declare const DEFAULT_LOADING_GLITCH_FRAME_STRIDE = 48;
/** @deprecated используйте `DEFAULT_LOADING_GLITCH_FRAME_STRIDE` */
export declare const LOADING_GLITCH_FRAME_STRIDE = 48;
export declare function clampLoadingGlitchFrameStride(raw: number | undefined): number;
export declare function clamp01to100(v: number): number;
export type FillTiers = {
    bright: string;
    mid: string;
    ghost: string;
};
export declare function buildFillTiers(fillColor: string): FillTiers;
export type ComputeProgressPixelInput = {
    displayValue: number;
    safeRows: number;
    safeCols: number;
    fillColor: string;
    tiers: FillTiers;
    tipGlitchTiers: boolean;
    loading: boolean;
    loadingLoop: boolean;
    loadingGlitchFrame: number;
    /** Сколько RAF-кадров на шаг фазы глитча при loading (больше — медленнее). */
    loadingGlitchFrameStride?: number;
    /**
     * Незаполненная часть — `null` (цвет `PIXEL_OFF` как у инвейдеров), без зелёного ghost.
     * @default false
     */
    neutralOffPixels?: boolean;
};
/** Пиксельные цвета строки за строкой: длина safeRows * safeCols. */
export declare function computeProgressPixelData(input: ComputeProgressPixelInput): (string | null)[];
