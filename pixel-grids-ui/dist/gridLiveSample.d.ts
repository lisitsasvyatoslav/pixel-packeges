import type { PixelGridExportSnapshot } from './gridExportCore';
export type SampleGridsAnimationResult = {
    frames: PixelGridExportSnapshot[];
    /** Задержка кадра для GIF/SVG (по `gifFps` в настройках). */
    delayMs: number;
};
/**
 * Снимает кадры живой анимации (React + rAF в сценарии сетки).
 * Раньше ждали `1000/fps` между кадрами — десятки секунд; теперь снимаем по двойному rAF
 * (после коммита React) и прореживаем до целевого fps.
 */
export declare function sampleGridsAnimationFrames(getSnapshot: () => PixelGridExportSnapshot | null, options: {
    fps: number;
    maxFrames: number;
    maxDurationMs: number;
}): Promise<SampleGridsAnimationResult>;
