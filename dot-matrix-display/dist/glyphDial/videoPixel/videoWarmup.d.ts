/** Часть движков не отдаёт кадры элементу <video>, пока он не в документе с ненулевым «layout». */
export declare function attachVideoForPixelDecode(video: HTMLVideoElement): void;
export declare function detachVideoForPixelDecode(video: HTMLVideoElement): void;
/**
 * WebM и др.: размер кадра и длительность иногда доступны только после loadeddata;
 * без короткого play() часть файлов не отдаёт кадр в canvas.
 */
export declare function waitVideoReadyForSampling(video: HTMLVideoElement): Promise<void>;
