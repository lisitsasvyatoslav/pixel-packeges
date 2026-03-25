/**
 * Чистая логика пиксельной полосы прогресса (без React).
 * Используется PixelProgressBar и при необходимости тестами.
 */
/**
 * Сколько RAF-кадров держим один «кадр» глитча между рядами (больше — медленнее).
 * Паттерн не должен зависеть от displayValue — иначе он меняется каждый кадр анимации.
 */
export declare const LOADING_GLITCH_FRAME_STRIDE = 24;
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
};
/** Пиксельные цвета строки за строкой: длина safeRows * safeCols. */
export declare function computeProgressPixelData(input: ComputeProgressPixelInput): (string | null)[];
