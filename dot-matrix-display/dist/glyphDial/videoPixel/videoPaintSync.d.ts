declare function waitTwoAnimationFrames(): Promise<void>;
/**
 * Дождаться декодированного кадра перед drawImage.
 * `full` — первый кадр / капризные WebM; `fast` — после seek (короче таймаут и меньше rAF).
 */
export declare function waitForVideoPaint(video: HTMLVideoElement, mode: 'full' | 'fast'): Promise<void>;
/** Экспорт для `videoWarmup` (kick decode после play). */
export { waitTwoAnimationFrames };
