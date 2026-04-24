/** Ограничения по умолчанию для пикселизации видео в браузере. */
export declare const VIDEO_PIXEL_LIMITS: {
    /** Не обрабатываем дольше (сек), остальное обрезаем. */
    readonly maxDurationSec: 30;
    /** Верхняя граница числа кадров (память / время). */
    readonly maxFrames: 300;
    /** Если исходное видео выше — ошибка (до даунскейла). */
    readonly maxSourceWidth: 3840;
    readonly maxSourceHeight: 2160;
    /** Даунскейл перед семплом (ускоряет drawImage + createImageBitmap). */
    readonly maxDecodeWidth: 1920;
    readonly maxDecodeHeight: 1080;
};
export type VideoPixelLimits = Partial<typeof VIDEO_PIXEL_LIMITS>;
export declare const VIDEO_LOG_PREFIX = "[dot-matrix video]";
export declare function formatVideoSrcForLog(src: string): string;
/** Допуск при проверке `buffered` (сек). */
export declare const BUFFER_T_EPS = 0.4;
/** Таймауты и пороги seek / RVFC / ожидания буфера (единая точка настройки). */
export declare const VIDEO_DECODE_TIMINGS: {
    readonly seekTimeoutMs: 45000;
    /** Совпадает с таймаутом `waitVideoReadyForSampling`. */
    readonly metaWarmupTimeoutMs: 45000;
    readonly bufferWaitFirstMs: 14000;
    readonly bufferWaitRestMs: 4000;
    readonly paintRvfcFullMs: 420;
    readonly paintRvfcFastMs: 160;
    readonly paintFallbackRafFull: 4;
    readonly paintFallbackRafFast: 2;
    /** Уже на целевом времени — только дождаться отрисовки. */
    readonly seekAlreadyAtTargetSec: 0.02;
    /** Seek завершился до события `seeked`. */
    readonly seekRafNoSeekedToleranceSec: 0.12;
    readonly seekTargetClampEps: 0.001;
    readonly clampDurationFallbackEps: 0.001;
};
