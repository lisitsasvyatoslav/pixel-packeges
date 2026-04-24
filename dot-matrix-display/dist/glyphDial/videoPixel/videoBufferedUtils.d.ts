export declare function isTimeBuffered(video: HTMLVideoElement, t: number): boolean;
/**
 * Дождаться, пока диапазон buffered покроет время t (moov в конце MP4, ленивый WebM).
 * По таймауту выходим — для blob: часто seek всё равно сработает.
 */
export declare function waitUntilTimeBuffered(video: HTMLVideoElement, t: number, maxMs: number): Promise<void>;
export declare function getBufferedEndSec(video: HTMLVideoElement): number | null;
/** Есть ли у элемента ненулевой seekable-диапазон (часто спасает WebM с duration === Infinity). */
export declare function hasPositiveSeekable(video: HTMLVideoElement): boolean;
