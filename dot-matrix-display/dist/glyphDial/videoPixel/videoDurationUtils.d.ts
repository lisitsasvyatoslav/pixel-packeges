/**
 * Реальная длина клипа для seek (не завышать оценку — иначе лишние seek и чёрные кадры на части WebM).
 */
export declare function clampDurationForSeek(video: HTMLVideoElement, estimated: number, maxCap: number): number;
/**
 * Конечная длительность для семплинга: metadata, seekable или верхняя планка (Infinity у файла).
 */
export declare function resolvePlaybackDuration(video: HTMLVideoElement, maxCap: number): number;
export declare function videoReadyForSampling(video: HTMLVideoElement): boolean;
