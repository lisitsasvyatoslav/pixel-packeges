/** Ограничения по умолчанию для пикселизации видео в браузере. */
export const VIDEO_PIXEL_LIMITS = {
  /** Не обрабатываем дольше (сек), остальное обрезаем. */
  maxDurationSec: 30,
  /** Верхняя граница числа кадров (память / время). */
  maxFrames: 300,
  /** Если исходное видео выше — ошибка (до даунскейла). */
  maxSourceWidth: 3840,
  maxSourceHeight: 2160,
  /** Даунскейл перед семплом (ускоряет drawImage + createImageBitmap). */
  maxDecodeWidth: 1920,
  maxDecodeHeight: 1080,
} as const

export type VideoPixelLimits = Partial<typeof VIDEO_PIXEL_LIMITS>

export const VIDEO_LOG_PREFIX = '[dot-matrix video]'

export function formatVideoSrcForLog(src: string): string {
  const s = src.trim()
  if (s.startsWith('blob:')) {
    return s.length > 48 ? `${s.slice(0, 44)}…` : s
  }
  if (s.startsWith('data:')) {
    return `data:… (~${Math.max(1, Math.round(s.length / 1024))} KiB)`
  }
  if (s.length > 72) return `${s.slice(0, 70)}…`
  return s
}

/** Допуск при проверке `buffered` (сек). */
export const BUFFER_T_EPS = 0.4

/** Таймауты и пороги seek / RVFC / ожидания буфера (единая точка настройки). */
export const VIDEO_DECODE_TIMINGS = {
  seekTimeoutMs: 45_000,
  /** Совпадает с таймаутом `waitVideoReadyForSampling`. */
  metaWarmupTimeoutMs: 45_000,
  bufferWaitFirstMs: 14_000,
  bufferWaitRestMs: 4000,
  paintRvfcFullMs: 420,
  paintRvfcFastMs: 160,
  paintFallbackRafFull: 4,
  paintFallbackRafFast: 2,
  /** Уже на целевом времени — только дождаться отрисовки. */
  seekAlreadyAtTargetSec: 0.02,
  /** Seek завершился до события `seeked`. */
  seekRafNoSeekedToleranceSec: 0.12,
  seekTargetClampEps: 1e-3,
  clampDurationFallbackEps: 1e-3,
} as const
